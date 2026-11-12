namespace Poo_HMS.Domain.Entities;

public class FoodIngredient
{
    public int FoodIngredientID { get; set; }
    public int FoodID { get; set; }
    public int IngredientID { get; set; }
    public decimal? Quantity { get; set; }
    public string? Unit { get; set; }

    // Navigation
    public Food Food { get; set; } = null!;
    public Ingredient Ingredient { get; set; } = null!;
}
