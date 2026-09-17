namespace Poo_HMS.Application.Authentication.DTOs;

public class ChangePasswordRequestDto
{
    public int UserID { get; set; }
    public string CurrentPassword { get; set; } = null!;
    public string NewPassword { get; set; } = null!;
}
