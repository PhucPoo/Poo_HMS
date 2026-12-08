namespace Poo_HMS.Application.MealPlans.DTOs;

public class MealPlanScoreDto
{
    public decimal TotalScore { get; set; }
    public decimal GoalScore { get; set; }
    public decimal DiseaseScore { get; set; }
    public decimal BalanceScore { get; set; }
    public decimal? FavoriteScore { get; set; }
    public decimal MenuCalories { get; set; }
    public decimal TargetCalories { get; set; }
    public decimal ProteinPercentage { get; set; }
    public decimal CarbPercentage { get; set; }
    public decimal FatPercentage { get; set; }
    public int SafeDishCount { get; set; }
    public int TotalDishCount { get; set; }
}
