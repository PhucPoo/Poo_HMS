namespace Poo_HMS.Application.Foods.DTOs;

public class FoodDetailDto : FoodDto
{
    public IReadOnlyList<FoodIngredientDto> Ingredients { get; set; } = new List<FoodIngredientDto>();
    public decimal AverageRating { get; set; }
    public int ReviewCount { get; set; }
    public bool IsFavorite { get; set; }
}
