namespace Poo_HMS.Application.Users.DTOs;

public class UserFilterDto
{
    public string? Keyword { get; set; }
    public int? RoleID { get; set; }
    public string? Status { get; set; }
    public bool? IsEmailVerified { get; set; }
}
