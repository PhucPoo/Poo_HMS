namespace Poo_HMS.Application.Nutrition.DTOs;

public class FoodNutritionDto
{
    public int FoodID { get; set; }
    public string FoodName { get; set; } = null!;
    public decimal Calories { get; set; }
    public decimal Protein { get; set; }
    public decimal Carb { get; set; }
    public decimal Fat { get; set; }
}
