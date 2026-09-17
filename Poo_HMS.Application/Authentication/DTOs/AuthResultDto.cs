namespace Poo_HMS.Application.Authentication.DTOs;

public class AuthResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = null!;
    public AuthResponseDto? Data { get; set; }
    public string? OtpCode { get; set; }
}
