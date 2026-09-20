namespace Poo_HMS.Application.Foods.DTOs;

public class FoodIngredientDto
{
    public int FoodIngredientID { get; set; }
    public int FoodID { get; set; }
    public int IngredientID { get; set; }
    public string IngredientName { get; set; } = null!;
    public decimal Quantity { get; set; }
    public string? Unit { get; set; }
}
