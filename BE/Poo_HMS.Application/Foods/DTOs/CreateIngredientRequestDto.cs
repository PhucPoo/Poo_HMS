namespace Poo_HMS.Application.Foods.DTOs;

public class CreateIngredientRequestDto
{
    public string IngredientName { get; set; } = null!;
    public decimal CaloriesPer100g { get; set; }
}
