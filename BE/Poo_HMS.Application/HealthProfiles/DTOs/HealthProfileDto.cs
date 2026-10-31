namespace Poo_HMS.Application.HealthProfiles.DTOs;

public class HealthProfileDto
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
    public List<string> DietaryConditions { get; set; } = [];
    public List<string> AvoidedIngredients { get; set; } = [];
    public string? DietType { get; set; }
    public List<string> FoodPreferences { get; set; } = [];
}
