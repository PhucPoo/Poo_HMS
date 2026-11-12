namespace Poo_HMS.Application.Foods.DTOs;

public class IngredientCatalogDto
{
    public int IngredientID { get; set; }
    public string IngredientName { get; set; } = null!;
    public decimal? CaloriesPer100g { get; set; }
    public string? NutritionSource { get; set; }
}
