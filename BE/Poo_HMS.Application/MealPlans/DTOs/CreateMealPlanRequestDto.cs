namespace Poo_HMS.Application.MealPlans.DTOs;

public class CreateMealPlanRequestDto
{
    public DateOnly? PlanDate { get; set; }
    public string? Notes { get; set; }
    public List<CreateMealPlanItemDto>? Items { get; set; }
}

public class CreateMealPlanItemDto
{
    public int FoodID { get; set; }
    public string MealType { get; set; } = "General";
    public decimal Quantity { get; set; } = 1;
}
