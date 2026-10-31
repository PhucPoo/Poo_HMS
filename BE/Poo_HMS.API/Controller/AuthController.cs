using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Authentication.DTOs;
using Poo_HMS.Application.Authentication.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }
    private IActionResult HandleResult(AuthResultDto result)
    {
        if (result.Success)
        {
            return Ok(result);
        }

        return result.Message?.Contains("not found", StringComparison.OrdinalIgnoreCase) == true
            ? NotFound(result)
            : BadRequest(result);
    }
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequestDto request,CancellationToken cancellationToken)
        =>HandleResult(await _authService.RegisterAsync(request,cancellationToken));

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request,CancellationToken cancellationToken)
        => HandleResult(await _authService.LoginAsync(request,cancellationToken));

    [HttpPost("verify-email")]
    public async Task<IActionResult> VerifyEmail([FromBody] VerifyOtpRequestDto request,CancellationToken cancellationToken)
        => HandleResult(await _authService.VerifyEmailAsync(request,cancellationToken));

    [HttpPost("resend-otp")]
    public async Task<IActionResult> ResendOtp([FromBody] ResendOtpRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _authService.ResendOtpAsync(request, cancellationToken));

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDto request,CancellationToken cancellationToken)
        => HandleResult(await _authService.ForgotPasswordAsync(request,cancellationToken));

    [HttpPost("verify-reset-password-otp")]
    public async Task<IActionResult> VerifyPasswordResetOtp([FromBody] VerifyOtpRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _authService.VerifyPasswordResetOtpAsync(request, cancellationToken));

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDto request,CancellationToken cancellationToken)
        => HandleResult(await _authService.ResetPasswordAsync(request,cancellationToken));

    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequestDto request,CancellationToken cancellationToken)
        => HandleResult(await _authService.ChangePasswordAsync(request,cancellationToken));
}
