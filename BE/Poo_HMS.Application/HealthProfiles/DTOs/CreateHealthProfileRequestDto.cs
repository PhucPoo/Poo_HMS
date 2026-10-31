namespace Poo_HMS.Application.HealthProfiles.DTOs;

public class CreateHealthProfileRequestDto
{
    public int Age { get; set; }
    public string Gender { get; set; } = null!;
    public decimal Height { get; set; }
    public decimal Weight { get; set; }
    public string ActivityLevel { get; set; } = "Sedentary";
    public List<string> DietaryConditions { get; set; } = [];
    public List<string> AvoidedIngredients { get; set; } = [];
    public string? DietType { get; set; }
    public List<string> FoodPreferences { get; set; } = [];
}
