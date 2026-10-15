namespace Poo_HMS.Application.Nutrition.DTOs;

public class RecommendationRequestDto
{
    public int UserID { get; set; }
    public string Goal { get; set; } = "maintain";
    public List<string>? Conditions { get; set; }
    public int MealsPerDay { get; set; } = 3;
    public decimal? TargetCalories { get; set; }
    public string Language { get; set; } = "vn";
}





