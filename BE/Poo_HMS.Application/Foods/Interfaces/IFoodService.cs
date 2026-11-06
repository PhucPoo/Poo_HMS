using Poo_HMS.Application.Foods.DTOs;

namespace Poo_HMS.Application.Foods.Interfaces;

public interface IFoodService
{
    Task<FoodResultDto> GetFoodsAsync(int? page = null, int? pageSize = null, CancellationToken cancellationToken = default);

    Task<FoodResultDto> GetFoodDetailAsync(int foodId, int? currentUserId = null, CancellationToken cancellationToken = default);

    Task<FoodResultDto> SearchFoodsAsync(string keyword, CancellationToken cancellationToken = default);

    Task<FoodResultDto> FilterByCategoryAsync(int categoryId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> FilterByMealTypeAsync(string mealType, CancellationToken cancellationToken = default);

    Task<FoodResultDto> FilterByCaloriesAsync(decimal minCalories, decimal maxCalories, CancellationToken cancellationToken = default);

    Task<FoodResultDto> FilterByNutritionAsync(decimal? minProtein, decimal? maxCarb, decimal? maxFat, CancellationToken cancellationToken = default);

    Task<FoodResultDto> FilterByHealthGoalAsync(string healthGoal, CancellationToken cancellationToken = default);

    Task<FoodResultDto> FilterByDietTypeAsync(string dietType, CancellationToken cancellationToken = default);

    Task<FoodResultDto> FilterFoodsAsync(FoodFilterDto filter, CancellationToken cancellationToken = default);

    Task<FoodResultDto> GetNutritionInfoAsync(int foodId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> GetIngredientsAsync(int foodId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> GetCookingInfoAsync(int foodId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> GetFoodsByHealthConditionAsync(int userId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> GetRecommendedFoodsAsync(int userId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> AddFavoriteFoodAsync(int userId, int foodId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> RemoveFavoriteFoodAsync(int userId, int foodId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> GetFavoriteFoodsAsync(int userId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> AddReviewAsync(int userId, int foodId, AddFoodReviewRequestDto request, CancellationToken cancellationToken = default);

    Task<FoodResultDto> GetReviewsAsync(int foodId, CancellationToken cancellationToken = default);

    Task<FoodResultDto> ReportFoodAsync(int userId, int foodId, CreateFoodReportRequestDto request, CancellationToken cancellationToken = default);
}
