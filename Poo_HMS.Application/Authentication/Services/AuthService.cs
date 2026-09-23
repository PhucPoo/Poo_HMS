using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using Poo_HMS.Application.Authentication.DTOs;
using Poo_HMS.Application.Authentication.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Authentication.Services;

public class AuthService : IAuthService
{
    private const string EmailVerificationPurpose = "EmailVerification";
    private const string ResetPasswordPurpose = "ResetPassword";
    private const string DefaultUserRoleName = "User";
    private const int OtpExpireMinutes = 10;
    private const int MinPasswordLength = 6;

    private readonly IUserRepository _userRepository;
    private readonly IRepository<Role> _roleRepository;
    private readonly IRepository<OTPVerification> _otpRepository;
    private readonly IConfiguration _configuration;

    public AuthService(
        IUserRepository userRepository,
        IRepository<Role> roleRepository,
        IRepository<OTPVerification> otpRepository,
        IConfiguration configuration)
    {
        _userRepository = userRepository;
        _roleRepository = roleRepository;
        _otpRepository = otpRepository;
        _configuration = configuration;
    }

    // function RegisterAsync - Create a new user account and generate an email OTP
    public async Task<AuthResultDto> RegisterAsync(RegisterRequestDto request, CancellationToken cancellationToken = default)
    {
        var email = NormalizeEmail(request.Email);

        if (string.IsNullOrWhiteSpace(request.FullName) ||
            string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(request.Password))
        {
            return Fail("Full name, email and password are required.");
        }

        if (request.Password.Length < MinPasswordLength)
        {
            return Fail($"Password must be at least {MinPasswordLength} characters.");
        }

        if (await _userRepository.EmailExistsAsync(email, cancellationToken))
        {
            return Fail("Email is already registered.");
        }

        if (!string.IsNullOrWhiteSpace(request.Phone))
        {
            var existingPhone = await _userRepository.GetByPhoneAsync(request.Phone, cancellationToken);
            if (existingPhone is not null)
            {
                return Fail("Phone number is already registered.");
            }
        }

        var role = await GetDefaultUserRoleAsync(cancellationToken);
        if (role is null)
        {
            return Fail("Default user role was not found. Please seed Roles first.");
        }

        var otpCode = GenerateOtp();
        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim(),
            RoleID = role.RoleID,
            Status = "Active",
            IsEmailVerified = false
        };

        user.OTPVerifications.Add(new OTPVerification
        {
            OTPCode = otpCode,
            Purpose = EmailVerificationPurpose,
            ExpiredAt = DateTime.UtcNow.AddMinutes(OtpExpireMinutes),
            IsUsed = false
        });

        await _userRepository.AddAsync(user, cancellationToken);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return new AuthResultDto
        {
            Success = true,
            Message = "Registration successful. Please verify the OTP sent to your email.",
            OtpCode = otpCode
        };
    }

    // function LoginAsync - Authenticate a user by email and password, then return a JWT
    public async Task<AuthResultDto> LoginAsync(LoginRequestDto request, CancellationToken cancellationToken = default)
    {
        var email = NormalizeEmail(request.Email);
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(request.Password))
        {
            return Fail("Email and password are required.");
        }

        var user = await _userRepository.GetByEmailWithRoleAsync(email, cancellationToken);
        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            return Fail("Invalid email or password.");
        }

        if (!string.Equals(user.Status, "Active", StringComparison.OrdinalIgnoreCase))
        {
            return Fail("This account is not active.");
        }

        if (!user.IsEmailVerified)
        {
            return Fail("Email is not verified.");
        }

        var expiresAt = DateTime.UtcNow.AddMinutes(GetExpireMinutes());
        return new AuthResultDto
        {
            Success = true,
            Message = "Login successful.",
            Data = new AuthResponseDto
            {
                UserID = user.UserID,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role.RoleName,
                Token = GenerateJwt(user, expiresAt),
                ExpiresAt = expiresAt
            }
        };
    }

    // function VerifyEmailAsync - Confirm registration OTP and mark the email as verified
    public async Task<AuthResultDto> VerifyEmailAsync(VerifyOtpRequestDto request, CancellationToken cancellationToken = default)
    {
        var user = await GetUserForOtpAsync(request.Email, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var otp = await GetValidOtpAsync(user.UserID, request.OtpCode, EmailVerificationPurpose, cancellationToken);
        if (otp is null)
        {
            return Fail("Invalid or expired OTP.");
        }

        otp.IsUsed = true;
        user.IsEmailVerified = true;
        user.UpdatedAt = DateTime.UtcNow;

        _otpRepository.Update(otp);
        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return new AuthResultDto
        {
            Success = true,
            Message = "Email verified successfully."
        };
    }

    // function ForgotPasswordAsync - Create a reset-password OTP for an existing user
    public async Task<AuthResultDto> ForgotPasswordAsync(ForgotPasswordRequestDto request, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByEmailAsync(NormalizeEmail(request.Email), cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var otpCode = GenerateOtp();
        await _otpRepository.AddAsync(new OTPVerification
        {
            UserID = user.UserID,
            OTPCode = otpCode,
            Purpose = ResetPasswordPurpose,
            ExpiredAt = DateTime.UtcNow.AddMinutes(OtpExpireMinutes),
            IsUsed = false
        }, cancellationToken);
        await _otpRepository.SaveChangesAsync(cancellationToken);

        return new AuthResultDto
        {
            Success = true,
            Message = "OTP has been created for password reset.",
            OtpCode = otpCode
        };
    }

    // function ResetPasswordAsync - Verify reset OTP and update the password hash
    public async Task<AuthResultDto> ResetPasswordAsync(ResetPasswordRequestDto request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.NewPassword) || request.NewPassword.Length < MinPasswordLength)
        {
            return Fail($"Password must be at least {MinPasswordLength} characters.");
        }

        var user = await GetUserForOtpAsync(request.Email, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var otp = await GetValidOtpAsync(user.UserID, request.OtpCode, ResetPasswordPurpose, cancellationToken);
        if (otp is null)
        {
            return Fail("Invalid or expired OTP.");
        }

        otp.IsUsed = true;
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;

        _otpRepository.Update(otp);
        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return new AuthResultDto
        {
            Success = true,
            Message = "Password reset successful."
        };
    }

    // function ChangePasswordAsync - Update password after verifying the current password
    public async Task<AuthResultDto> ChangePasswordAsync(ChangePasswordRequestDto request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.NewPassword) || request.NewPassword.Length < MinPasswordLength)
        {
            return Fail($"Password must be at least {MinPasswordLength} characters.");
        }

        var user = await _userRepository.GetByIdAsync(request.UserID, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
        {
            return Fail("Current password is incorrect.");
        }

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;
        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return new AuthResultDto
        {
            Success = true,
            Message = "Password changed successfully."
        };
    }

    private async Task<Role?> GetDefaultUserRoleAsync(CancellationToken cancellationToken)
    {
        return await _roleRepository.FirstOrDefaultAsync(
            r => r.RoleName == DefaultUserRoleName,
            cancellationToken);
    }

    private async Task<User?> GetUserForOtpAsync(string email, CancellationToken cancellationToken)
    {
        return await _userRepository.GetByEmailAsync(NormalizeEmail(email), cancellationToken);
    }

    private async Task<OTPVerification?> GetValidOtpAsync(
        int userId,
        string? otpCode,
        string purpose,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(otpCode))
        {
            return null;
        }

        var now = DateTime.UtcNow;
        return await _otpRepository.FirstOrDefaultAsync(
            o => o.UserID == userId
                 && o.OTPCode == otpCode
                 && o.Purpose == purpose
                 && !o.IsUsed
                 && o.ExpiredAt >= now,
            cancellationToken);
    }

    private static string GenerateOtp()
    {
        return Random.Shared.Next(100000, 999999).ToString();
    }

    private static string NormalizeEmail(string? email)
    {
        return email?.Trim().ToLowerInvariant() ?? string.Empty;
    }

    private static AuthResultDto Fail(string message)
    {
        return new AuthResultDto
        {
            Success = false,
            Message = message
        };
    }

    private string GenerateJwt(User user, DateTime expiresAt)
    {
        var key = _configuration["Jwt:Key"]
            ?? throw new InvalidOperationException("Jwt:Key is not configured.");
        var issuer = _configuration["Jwt:Issuer"] ?? "Poo_HMS";
        var audience = _configuration["Jwt:Audience"] ?? "Poo_HMS";

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.UserID.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim(ClaimTypes.NameIdentifier, user.UserID.ToString()),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(ClaimTypes.Role, user.Role.RoleName)
        };

        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer,
            audience,
            claims,
            expires: expiresAt,
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private int GetExpireMinutes()
    {
        return int.TryParse(_configuration["Jwt:ExpireMinutes"], out var minutes) && minutes > 0
            ? minutes
            : 60;
    }
}
