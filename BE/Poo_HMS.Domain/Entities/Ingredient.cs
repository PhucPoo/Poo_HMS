using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Ingredient : BaseEntity
{
    public int IngredientID { get; set; }
    public string IngredientName { get; set; } = null!;
    public string? Unit { get; set; }
    public string? Description { get; set; }
    public decimal? CaloriesPer100g { get; set; }
    public string? NutritionSource { get; set; }

    // Navigation
    public ICollection<FoodIngredient> FoodIngredients { get; set; } = new List<FoodIngredient>();
}
