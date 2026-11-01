namespace Poo_HMS.Application.Users.DTOs;

public class UpdateProfileRequestDto
{
    public string FullName { get; set; } = null!;
    public string? Phone { get; set; }
    public DateOnly? DateOfBirth { get; set; }
}
