namespace Poo_HMS.Application.Authentication.DTOs;

public class ResetPasswordRequestDto
{
    public string Email { get; set; } = null!;
    public string OtpCode { get; set; } = null!;
    public string NewPassword { get; set; } = null!;
}
