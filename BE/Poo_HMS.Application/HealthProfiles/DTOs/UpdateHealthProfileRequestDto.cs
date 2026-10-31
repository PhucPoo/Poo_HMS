namespace Poo_HMS.Application.HealthProfiles.DTOs;

public class UpdateHealthProfileRequestDto
{
    public int? Age { get; set; }
    public string? Gender { get; set; }
    public decimal? Height { get; set; }
    public decimal? Weight { get; set; }
    public string? ActivityLevel { get; set; }
    public List<string>? DietaryConditions { get; set; }
    public List<string>? AvoidedIngredients { get; set; }
    public string? DietType { get; set; }
    public List<string>? FoodPreferences { get; set; }
}
