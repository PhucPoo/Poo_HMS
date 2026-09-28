namespace Poo_HMS.Application.Users.DTOs;

public class ReactivateAccountRequestDto
{
    public string Email { get; set; } = null!;
    public string Password { get; set; } = null!;
}
