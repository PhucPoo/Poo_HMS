using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class HealthProfile : AuditableEntity
{
    public int HealthProfileID { get; set; }
    public int UserID { get; set; }
    public int Age { get; set; }
    public string Gender { get; set; } = null!;
    public decimal Height { get; set; }
    public decimal Weight { get; set; }
    public decimal? BMI { get; set; }
    public decimal? BMR { get; set; }
    public decimal? TDEE { get; set; }
    public string ActivityLevel { get; set; } = null!;
    public string? DietaryConditions { get; set; }
    public string? AvoidedIngredients { get; set; }
    public string? DietType { get; set; }
    public string? FoodPreferences { get; set; }

    // Navigation
    public User User { get; set; } = null!;
}
