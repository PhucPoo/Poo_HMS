namespace Poo_HMS.Application.Users.DTOs;

public class UserDetailDto
{
    // User entity properties
    public int UserID { get; set; }
    public string FullName { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string? Phone { get; set; }
    public string? Avatar { get; set; }
    public int RoleID { get; set; }
    public string RoleName { get; set; } = null!;
    public string Status { get; set; } = null!;
    public bool IsEmailVerified { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    // HealthProfile entity properties
    public int? HealthProfileID { get; set; }
    public int? Age { get; set; }
    public string? Gender { get; set; }
    public decimal? Height { get; set; }
    public decimal? Weight { get; set; }
    public decimal? BMI { get; set; }
    public decimal? BMR { get; set; }
    public decimal? TDEE { get; set; }
    public string? ActivityLevel { get; set; }

    // UserPoint entity properties
    public int? UserPointID { get; set; }
    public int? TotalPoints { get; set; }
    public int? WeeklyPoints { get; set; }
    public int? MonthlyPoints { get; set; }
}
