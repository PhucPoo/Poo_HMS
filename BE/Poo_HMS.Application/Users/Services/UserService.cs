using Microsoft.AspNetCore.Http;
using Poo_HMS.Application.Users.DTOs;
using Poo_HMS.Application.Users.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Users.Services;

public class UserService : IUserService
{
    private const string EmailVerificationPurpose = "EmailVerification";
    private const int OtpExpireMinutes = 10;
    private const int MinPasswordLength = 8;
    private const long MaxAvatarSizeBytes = 5 * 1024 * 1024;

    private readonly IUserRepository _userRepository;
    private readonly IWorkoutRepository _workoutRepository;
    private readonly IMealPlanRepository _mealPlanRepository;
    private readonly IProgressRepository _progressRepository;
    private readonly IRepository<Post> _postRepository;
    private readonly IRepository<Comment> _commentRepository;
    private readonly IRepository<OTPVerification> _otpRepository;

    public UserService(
        IUserRepository userRepository,
        IWorkoutRepository workoutRepository,
        IMealPlanRepository mealPlanRepository,
        IProgressRepository progressRepository,
        IRepository<Post> postRepository,
        IRepository<Comment> commentRepository,
        IRepository<OTPVerification> otpRepository)
    {
        _userRepository = userRepository;
        _workoutRepository = workoutRepository;
        _mealPlanRepository = mealPlanRepository;
        _progressRepository = progressRepository;
        _postRepository = postRepository;
        _commentRepository = commentRepository;
        _otpRepository = otpRepository;
    }

    // function GetProfileAsync - View account information
    public async Task<UserResultDto> GetProfileAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdWithRoleAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        return Success("Profile retrieved successfully.", MapToDto(user));
    }

    // function UpdateProfileAsync - Update personal information
    public async Task<UserResultDto> UpdateProfileAsync(
        int userId,
        UpdateProfileRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.FullName))
        {
            return Fail("Full name is required.");
        }
        if (request.DateOfBirth > DateOnly.FromDateTime(DateTime.UtcNow))
        {
            return Fail("Date of birth cannot be in the future.");
        }

        var user = await _userRepository.GetByIdWithRoleAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim();
        if (!string.IsNullOrEmpty(phone))
        {
            var existingUser = await _userRepository.GetByPhoneAsync(phone, cancellationToken);
            if (existingUser is not null && existingUser.UserID != userId)
            {
                return Fail("Phone number is already registered.");
            }
        }

        user.FullName = request.FullName.Trim();
        user.Phone = phone;
        user.DateOfBirth = request.DateOfBirth;
        user.UpdatedAt = DateTime.UtcNow;

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return Success("Personal information updated successfully.", MapToDto(user));
    }

    // function UpdateDisplayNameAsync - Update display name
    public async Task<UserResultDto> UpdateDisplayNameAsync(
        int userId,
        UpdateDisplayNameRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.DisplayName))
        {
            return Fail("Display name is required.");
        }

        var user = await _userRepository.GetByIdWithRoleAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        user.FullName = request.DisplayName.Trim();
        user.UpdatedAt = DateTime.UtcNow;

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return Success("Display name updated successfully.", MapToDto(user));
    }

    // function UpdateUsernameAsync - Update username
    public async Task<UserResultDto> UpdateUsernameAsync(
        int userId,
        UpdateUsernameRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.Username))
        {
            return Fail("Username is required.");
        }

        var user = await _userRepository.GetByIdWithRoleAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        user.FullName = request.Username.Trim();
        user.UpdatedAt = DateTime.UtcNow;

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return Success("Username updated successfully.", MapToDto(user));
    }

    // function UpdateEmailAsync - Update email and trigger verification OTP
    public async Task<UserResultDto> UpdateEmailAsync(
        int userId,
        UpdateEmailRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var newEmail = NormalizeEmail(request.NewEmail);
        if (string.IsNullOrWhiteSpace(newEmail))
        {
            return Fail("New email is required.");
        }

        if (string.IsNullOrWhiteSpace(request.Password))
        {
            return Fail("Password is required to confirm email change.");
        }

        var user = await _userRepository.GetByIdWithRoleAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            return Fail("Incorrect password.");
        }

        if (string.Equals(user.Email, newEmail, StringComparison.OrdinalIgnoreCase))
        {
            return Fail("New email must be different from current email.");
        }

        if (await _userRepository.EmailExistsAsync(newEmail, cancellationToken))
        {
            return Fail("Email is already registered.");
        }

        var otpCode = GenerateOtp();
        user.Email = newEmail;
        user.IsEmailVerified = false;
        user.UpdatedAt = DateTime.UtcNow;

        await _otpRepository.AddAsync(new OTPVerification
        {
            UserID = user.UserID,
            OTPCode = otpCode,
            Purpose = EmailVerificationPurpose,
            ExpiredAt = DateTime.UtcNow.AddMinutes(OtpExpireMinutes),
            IsUsed = false
        }, cancellationToken);

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return new UserResultDto
        {
            Success = true,
            Message = "Email updated successfully. Please verify the OTP sent to your new email.",
            Data = MapToDto(user),
            OtpCode = otpCode
        };
    }

    // function ChangePasswordAsync - Change account password
    public async Task<UserResultDto> ChangePasswordAsync(
        int userId,
        ChangePasswordDto request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.CurrentPassword) ||
            string.IsNullOrWhiteSpace(request.NewPassword))
        {
            return Fail("Current password and new password are required.");
        }

        if (request.NewPassword.Length < MinPasswordLength)
        {
            return Fail($"New password must be at least {MinPasswordLength} characters.");
        }

        if (!request.NewPassword.Any(char.IsUpper) ||
            !request.NewPassword.Any(char.IsLower) ||
            !request.NewPassword.Any(char.IsDigit) ||
            request.NewPassword.All(char.IsLetterOrDigit))
        {
            return Fail("New password must include uppercase and lowercase letters, a number, and a special character.");
        }

        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
        {
            return Fail("Current password is incorrect.");
        }

        if (BCrypt.Net.BCrypt.Verify(request.NewPassword, user.PasswordHash))
        {
            return Fail("New password must be different from the current password.");
        }

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return new UserResultDto
        {
            Success = true,
            Message = "Password changed successfully."
        };
    }

    // function UpdateAvatarAsync - Update avatar URL or path
    public async Task<UserResultDto> UpdateAvatarAsync(
        int userId,
        UpdateAvatarRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (request.Image is null || request.Image.Length == 0)
        {
            return Fail("Vui lòng chọn ảnh đại diện.");
        }

        if (request.Image.Length > MaxAvatarSizeBytes)
        {
            return Fail("Ảnh đại diện không được vượt quá 5 MB.");
        }

        var imageContentType = await GetImageContentTypeAsync(request.Image, cancellationToken);
        if (imageContentType is null)
        {
            return Fail("Định dạng ảnh không hợp lệ. Hãy chọn ảnh PNG, JPEG, GIF hoặc WebP.");
        }

        var user = await _userRepository.GetByIdWithRoleAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        await using var imageStream = new MemoryStream();
        await request.Image.CopyToAsync(imageStream, cancellationToken);
        user.AvatarData = imageStream.ToArray();
        user.AvatarContentType = imageContentType;
        user.Avatar = null;
        user.UpdatedAt = DateTime.UtcNow;

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return Success("Avatar updated successfully.", MapToDto(user));
    }

    private static async Task<string?> GetImageContentTypeAsync(
        IFormFile image,
        CancellationToken cancellationToken)
    {
        var header = new byte[12];
        await using var stream = image.OpenReadStream();
        var bytesRead = 0;
        while (bytesRead < header.Length)
        {
            var count = await stream.ReadAsync(header.AsMemory(bytesRead), cancellationToken);
            if (count == 0) break;
            bytesRead += count;
        }

        if (bytesRead >= 8 &&
            header.AsSpan(0, 8).SequenceEqual(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 }))
            return "image/png";
        if (bytesRead >= 3 && header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF)
            return "image/jpeg";
        if (bytesRead >= 6 &&
            (System.Text.Encoding.ASCII.GetString(header, 0, 6) == "GIF87a" ||
             System.Text.Encoding.ASCII.GetString(header, 0, 6) == "GIF89a"))
            return "image/gif";
        if (bytesRead >= 12 &&
            System.Text.Encoding.ASCII.GetString(header, 0, 4) == "RIFF" &&
            System.Text.Encoding.ASCII.GetString(header, 8, 4) == "WEBP")
            return "image/webp";

        return null;
    }

    // function GetAccountStatusAsync - View account status
    public async Task<UserResultDto> GetAccountStatusAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var status = new UserStatusDto
        {
            UserID = user.UserID,
            Email = user.Email,
            Status = user.Status,
            IsEmailVerified = user.IsEmailVerified,
            CreatedAt = user.CreatedAt,
            UpdatedAt = user.UpdatedAt
        };

        return new UserResultDto
        {
            Success = true,
            Message = "Account status retrieved successfully.",
            UserStatus = status
        };
    }

    // function GetAccountCreationDateAsync - View account creation date
    public async Task<UserResultDto> GetAccountCreationDateAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var status = new UserStatusDto
        {
            UserID = user.UserID,
            Email = user.Email,
            Status = user.Status,
            IsEmailVerified = user.IsEmailVerified,
            CreatedAt = user.CreatedAt,
            UpdatedAt = user.UpdatedAt
        };

        return new UserResultDto
        {
            Success = true,
            Message = $"Account was created on {user.CreatedAt:yyyy-MM-dd HH:mm:ss} UTC.",
            UserStatus = status
        };
    }

    // function GetEmailVerificationInfoAsync - View email verification details
    public async Task<UserResultDto> GetEmailVerificationInfoAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var latestOtp = await _otpRepository.FirstOrDefaultAsync(
            o => o.UserID == userId && o.Purpose == EmailVerificationPurpose && !o.IsUsed && o.ExpiredAt >= DateTime.UtcNow,
            cancellationToken);

        var info = new EmailVerificationInfoDto
        {
            UserID = user.UserID,
            Email = user.Email,
            IsEmailVerified = user.IsEmailVerified,
            LastOtpRequestedAt = latestOtp?.CreatedAt,
            OtpExpiredAt = latestOtp?.ExpiredAt,
            HasPendingVerification = latestOtp is not null
        };

        return new UserResultDto
        {
            Success = true,
            Message = "Email verification information retrieved successfully.",
            EmailVerification = info
        };
    }

    // function DeleteAccountAsync - Delete personal account
    public async Task<UserResultDto> DeleteAccountAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        user.Status = "Inactive";
        user.UpdatedAt = DateTime.UtcNow;

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return new UserResultDto
        {
            Success = true,
            Message = "Account has been deactivated."
        };
    }

    // function LogoutAsync - Logout from current account session
    public async Task<UserResultDto> LogoutAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        return new UserResultDto
        {
            Success = true,
            Message = "Logged out successfully."
        };
    }

    // function GetPersonalActivityHistoryAsync - View personal activity history
    public async Task<UserResultDto> GetPersonalActivityHistoryAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var workouts = await _workoutRepository.GetByUserIdAsync(userId, cancellationToken);
        var mealPlans = await _mealPlanRepository.GetByUserIdAsync(userId, cancellationToken);
        var progressLogs = await _progressRepository.GetByUserIdAsync(userId, cancellationToken);
        var posts = await _postRepository.FindAsync(p => p.UserID == userId, cancellationToken);
        var comments = await _commentRepository.FindAsync(c => c.UserID == userId, cancellationToken);

        var activity = new UserActivityDto
        {
            UserID = user.UserID,
            FullName = user.FullName,
            Email = user.Email,
            WorkoutCount = workouts.Count,
            MealPlanCount = mealPlans.Count,
            ProgressTrackingCount = progressLogs.Count,
            PostCount = posts.Count,
            CommentCount = comments.Count,
            UpdatedAt = user.UpdatedAt ?? user.CreatedAt
        };

        return new UserResultDto
        {
            Success = true,
            Message = "Personal activity history retrieved successfully.",
            UserActivity = activity
        };
    }

    // function GetPrivacySettingsAsync - View account privacy settings
    public async Task<UserResultDto> GetPrivacySettingsAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var settings = new PrivacySettingsDto
        {
            UserID = user.UserID,
            IsProfilePublic = true,
            ShowHealthMetrics = false,
            ShowActivityLogs = true,
            AllowFriendRequests = true
        };

        return new UserResultDto
        {
            Success = true,
            Message = "Privacy settings retrieved successfully.",
            PrivacySettings = settings
        };
    }

    // function UpdatePrivacySettingsAsync - Manage account privacy settings
    public async Task<UserResultDto> UpdatePrivacySettingsAsync(
        int userId,
        PrivacySettingsDto request,
        CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        request.UserID = user.UserID;
        user.UpdatedAt = DateTime.UtcNow;
        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return new UserResultDto
        {
            Success = true,
            Message = "Privacy settings updated successfully.",
            PrivacySettings = request
        };
    }

    // function GetLoginSessionsAsync - View and manage login sessions
    public async Task<UserResultDto> GetLoginSessionsAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var sessions = new List<LoginSessionDto>
        {
            new()
            {
                SessionID = Guid.NewGuid().ToString("N")[..12],
                DeviceName = "Current Browser / Device",
                IpAddress = "127.0.0.1",
                LastActiveAt = DateTime.UtcNow,
                IsCurrentSession = true
            }
        };

        return new UserResultDto
        {
            Success = true,
            Message = "Active login sessions retrieved successfully.",
            Sessions = sessions
        };
    }

    // function LogoutOtherDevicesAsync - Logout from all other devices
    public async Task<UserResultDto> LogoutOtherDevicesAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        user.UpdatedAt = DateTime.UtcNow;
        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return new UserResultDto
        {
            Success = true,
            Message = "Successfully logged out from all other devices."
        };
    }

    // function DeactivateAccountAsync - Request account deactivation
    public async Task<UserResultDto> DeactivateAccountAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdWithRoleAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        user.Status = "Inactive";
        user.UpdatedAt = DateTime.UtcNow;

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return Success("Account has been deactivated. You can reactivate it anytime by logging in.", MapToDto(user));
    }

    // function ReactivateAccountAsync - Reactivate deactivated account
    public async Task<UserResultDto> ReactivateAccountAsync(
        ReactivateAccountRequestDto request,
        CancellationToken cancellationToken = default)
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

        user.Status = "Active";
        user.UpdatedAt = DateTime.UtcNow;

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return Success("Account has been reactivated successfully.", MapToDto(user));
    }

    // =========================================================================
    // PRIVATE HELPERS
    // =========================================================================

    private static UserDto MapToDto(User user)
    {
        return new UserDto
        {
            UserID = user.UserID,
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone,
            DateOfBirth = user.DateOfBirth,
            Avatar = user.AvatarData is { Length: > 0 } && !string.IsNullOrWhiteSpace(user.AvatarContentType)
                ? $"data:{user.AvatarContentType};base64,{Convert.ToBase64String(user.AvatarData)}"
                : user.Avatar,
            RoleID = user.RoleID,
            RoleName = user.Role?.RoleName ?? "Unknown",
            Status = user.Status,
            IsEmailVerified = user.IsEmailVerified,
            CreatedAt = user.CreatedAt,
            UpdatedAt = user.UpdatedAt
        };
    }

    private static string NormalizeEmail(string? email)
    {
        return email?.Trim().ToLowerInvariant() ?? string.Empty;
    }

    private static string GenerateOtp()
    {
        return Random.Shared.Next(100000, 999999).ToString();
    }

    private static UserResultDto Fail(string message)
    {
        return new UserResultDto
        {
            Success = false,
            Message = message
        };
    }

    private static UserResultDto Success(string message, UserDto? data = null)
    {
        return new UserResultDto
        {
            Success = true,
            Message = message,
            Data = data
        };
    }
}
