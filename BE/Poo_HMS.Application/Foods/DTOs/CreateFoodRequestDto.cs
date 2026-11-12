namespace Poo_HMS.Application.Foods.DTOs;

public class ManageFoodIngredientRequestDto
{
    public int IngredientID { get; set; }
    public decimal? Quantity { get; set; }
    public string? Unit { get; set; }
}

public class CreateFoodRequestDto
{
    public int CategoryID { get; set; }
    public string FoodName { get; set; } = null!;
    public string? Description { get; set; }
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
    public string? Image { get; set; }
    public int? CookingTime { get; set; }
    public string? Difficulty { get; set; }
    public bool IsActive { get; set; } = true;
    public List<ManageFoodIngredientRequestDto> Ingredients { get; set; } = new();
}
