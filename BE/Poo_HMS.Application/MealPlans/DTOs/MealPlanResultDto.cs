namespace Poo_HMS.Application.MealPlans.DTOs;

public class MealPlanResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = null!;
    public MealPlanDto? Data { get; set; }
    public IReadOnlyList<MealPlanDto>? Items { get; set; }
    public IReadOnlyList<string> Warnings { get; set; } = [];
    public MealPlanScoreDto? Score { get; set; }
    public decimal? TargetCalories { get; set; }
}
