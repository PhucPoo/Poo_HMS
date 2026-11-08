namespace Poo_HMS.Application.MealPlans.DTOs;

public class MealPlanDto
{
    public int MealPlanID { get; set; }
    public int UserID { get; set; }
    public DateOnly PlanDate { get; set; }
    public decimal TotalCalories { get; set; }
    public decimal TotalProtein { get; set; }
    public decimal TotalCarb { get; set; }
    public decimal TotalFat { get; set; }
    public string? Notes { get; set; }
    public string Status { get; set; } = "Pending";
    public string? RejectionReason { get; set; }
    public IReadOnlyList<MealPlanDetailDto>? Details { get; set; }
    public MealPlanScoreDto? RecommendationScore { get; set; }
}
