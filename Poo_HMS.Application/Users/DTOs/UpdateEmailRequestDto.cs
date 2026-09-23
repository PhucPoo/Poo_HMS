namespace Poo_HMS.Application.Users.DTOs;

public class UpdateEmailRequestDto
{
    public string NewEmail { get; set; } = null!;
    public string Password { get; set; } = null!;
}
