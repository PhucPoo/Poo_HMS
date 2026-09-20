namespace Poo_HMS.Application.Foods.DTOs;

public class FoodCookingDto
{
    public int FoodID { get; set; }
    public string FoodName { get; set; } = null!;
    public int? CookingTime { get; set; }
    public string? Difficulty { get; set; }
    public string? Description { get; set; }
    public IReadOnlyList<FoodIngredientDto> Ingredients { get; set; } = new List<FoodIngredientDto>();
}
