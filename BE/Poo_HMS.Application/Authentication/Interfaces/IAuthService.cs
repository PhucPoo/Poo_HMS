using Poo_HMS.Application.Authentication.DTOs;

namespace Poo_HMS.Application.Authentication.Interfaces;

public interface IAuthService
{
    Task<AuthResultDto> RegisterAsync(RegisterRequestDto request, CancellationToken cancellationToken = default);

    Task<AuthResultDto> LoginAsync(LoginRequestDto request, CancellationToken cancellationToken = default);

    Task<AuthResultDto> VerifyEmailAsync(VerifyOtpRequestDto request, CancellationToken cancellationToken = default);

    Task<AuthResultDto> ResendOtpAsync(ResendOtpRequestDto request, CancellationToken cancellationToken = default);

    Task<AuthResultDto> ForgotPasswordAsync(ForgotPasswordRequestDto request, CancellationToken cancellationToken = default);

    Task<AuthResultDto> VerifyPasswordResetOtpAsync(VerifyOtpRequestDto request, CancellationToken cancellationToken = default);

    Task<AuthResultDto> ResetPasswordAsync(ResetPasswordRequestDto request, CancellationToken cancellationToken = default);

    Task<AuthResultDto> ChangePasswordAsync(ChangePasswordRequestDto request, CancellationToken cancellationToken = default);
}
