using Poo_HMS.Application.Foods.DTOs;

namespace Poo_HMS.Application.Foods.Interfaces;

public interface IAdminFoodService
{
    Task<FoodResultDto> CreateFoodAsync(CreateFoodRequestDto request, CancellationToken cancellationToken = default);

    Task<FoodResultDto> UpdateFoodAsync(int foodId, UpdateFoodRequestDto request, CancellationToken cancellationToken = default);

    Task<FoodResultDto> DeleteFoodAsync(int foodId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> GetAllFoodsAsync(CancellationToken cancellationToken = default);

    Task<FoodResultDto> GetFoodDetailAsync(int foodId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> SearchFoodsAsync(string keyword, CancellationToken cancellationToken = default);

    Task<FoodResultDto> FilterFoodsAsync(FoodFilterDto filter, CancellationToken cancellationToken = default);

    Task<FoodResultDto> ToggleFoodStatusAsync(int foodId, bool isActive, CancellationToken cancellationToken = default);

    Task<FoodResultDto> UpdateNutritionAsync(int foodId, FoodNutritionDto request, CancellationToken cancellationToken = default);

    Task<FoodResultDto> ManageIngredientsAsync(int foodId, List<ManageFoodIngredientRequestDto> request, CancellationToken cancellationToken = default);

    Task<FoodResultDto> GetIngredientCatalogAsync(CancellationToken cancellationToken = default);

    Task<FoodResultDto> CreateIngredientAsync(CreateIngredientRequestDto request, CancellationToken cancellationToken = default);

    Task<FoodResultDto> UpdateIngredientAsync(int ingredientId, CreateIngredientRequestDto request, CancellationToken cancellationToken = default);

    Task<FoodResultDto> DeleteIngredientAsync(int ingredientId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> BackfillIngredientsAsync(CancellationToken cancellationToken = default);

    Task<FoodResultDto> UpdateCookingInstructionsAsync(int foodId, int? cookingTime, string? difficulty, string? description, CancellationToken cancellationToken = default);

    Task<FoodResultDto> GetCategoriesAsync(CancellationToken cancellationToken = default);

    Task<FoodResultDto> CreateCategoryAsync(CreateFoodCategoryRequestDto request, CancellationToken cancellationToken = default);

    Task<FoodResultDto> UpdateCategoryAsync(int categoryId, CreateFoodCategoryRequestDto request, CancellationToken cancellationToken = default);

    Task<FoodResultDto> DeleteCategoryAsync(int categoryId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> ManageSuitableDietTypesAsync(int foodId, string dietTypes, CancellationToken cancellationToken = default);

    Task<FoodResultDto> ManageHealthGoalsAsync(int foodId, string healthGoals, CancellationToken cancellationToken = default);

    Task<FoodResultDto> ManageReviewStatusAsync(int reviewId, string status, CancellationToken cancellationToken = default);

    Task<FoodResultDto> GetReportsAsync(CancellationToken cancellationToken = default);

    Task<FoodResultDto> ResolveReportAsync(int reportId, ResolveFoodReportRequestDto request, CancellationToken cancellationToken = default);
}
