namespace Poo_HMS.Application.Foods.DTOs;

public class FoodResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = null!;
    public FoodDto? Data { get; set; }
    public FoodDetailDto? FoodDetail { get; set; }
    public FoodNutritionDto? Nutrition { get; set; }
    public FoodCookingDto? Cooking { get; set; }
    public FoodReviewDto? Review { get; set; }
    public FoodReportDto? Report { get; set; }
    public FoodCategoryDto? Category { get; set; }
    public IReadOnlyList<FoodDto>? Foods { get; set; }
    public IReadOnlyList<FoodIngredientDto>? Ingredients { get; set; }
    public IReadOnlyList<FoodReviewDto>? Reviews { get; set; }
    public IReadOnlyList<FoodReportDto>? Reports { get; set; }
    public IReadOnlyList<FoodCategoryDto>? Categories { get; set; }
    public IReadOnlyList<IngredientCatalogDto>? IngredientCatalog { get; set; }
    public IngredientCatalogDto? Ingredient { get; set; }
    public int? PageNumber { get; set; }
    public int? PageSize { get; set; }
    public int? TotalCount { get; set; }
    public int? TotalPages { get; set; }
}
