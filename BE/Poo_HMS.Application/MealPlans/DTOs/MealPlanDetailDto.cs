namespace Poo_HMS.Application.MealPlans.DTOs;

public class MealPlanDetailDto
{
    public int MealPlanDetailID { get; set; }
    public int MealPlanID { get; set; }
    public int FoodID { get; set; }
    public string MealType { get; set; } = null!;
    public decimal Quantity { get; set; }
    public decimal? Calories { get; set; }
    public decimal? Protein { get; set; }
    public decimal? Carb { get; set; }
    public decimal? Fat { get; set; }
    public string? FoodName { get; set; }
    public string? FoodImage { get; set; }
}
