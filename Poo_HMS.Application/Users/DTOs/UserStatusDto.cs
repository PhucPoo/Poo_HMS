namespace Poo_HMS.Application.Users.DTOs;

public class UserStatusDto
{
    public int UserID { get; set; }
    public string Email { get; set; } = null!;
    public string Status { get; set; } = null!;
    public bool IsEmailVerified { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
