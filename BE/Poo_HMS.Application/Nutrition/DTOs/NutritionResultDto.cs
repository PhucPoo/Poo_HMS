namespace Poo_HMS.Application.Nutrition.DTOs;

public class NutritionResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = null!;
    public FoodNutritionDto? Food { get; set; }
    public DailyNeedsDto? DailyNeeds { get; set; }
    public FoodNutritionDto? ConsumedTotals { get; set; }
    public DailyNeedsDto? Remaining { get; set; }
}
