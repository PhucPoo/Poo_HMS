namespace Poo_HMS.Application.MealPlans.DTOs;

public class UpdateMealPlanRequestDto
{
    public string? Notes { get; set; }
}

public class AddMealPlanItemRequestDto
{
    public int FoodID { get; set; }
    public string MealType { get; set; } = "General";
    public decimal Quantity { get; set; } = 1;
}

public class UpdateMealPlanItemRequestDto
{
    public decimal? Quantity { get; set; }
}
