namespace Poo_HMS.Application.Nutrition.DTOs;

public class FoodNutritionDto
{
    public int FoodID { get; set; }
    public string FoodName { get; set; } = null!;
    public decimal Calories { get; set; }
    public decimal Protein { get; set; }
    public decimal Carb { get; set; }
    public decimal Fat { get; set; }
    public decimal? Fiber { get; set; }
    public decimal? VitaminA { get; set; }
    public decimal? VitaminC { get; set; }
    public decimal? VitaminD { get; set; }
    public decimal? Calcium { get; set; }
    public decimal? Iron { get; set; }
    public decimal? Zinc { get; set; }
    public decimal? Magnesium { get; set; }
}
