using Poo_HMS.Application.MealPlans.DTOs;

namespace Poo_HMS.Application.MealPlans.Interfaces;

public interface IMealPlanService
{
    Task<MealPlanResultDto> GetRecommendedPlansAsync(int userId, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> GetMealPlanByDateAsync(int userId, DateOnly date, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> GetMealPlanScoreAsync(int userId, DateOnly date, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> PreviewMealPlanScoreAsync(int userId, CreateMealPlanRequestDto request, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> GetTargetCaloriesAsync(int userId, DateOnly date, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> GetMealPlanDetailAsync(int mealPlanId, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> GetFoodWarningsAsync(int userId, int foodId, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> CreateMealPlanAsync(int userId, CreateMealPlanRequestDto request, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> SubmitMealPlanAsync(int userId, int mealPlanId, CreateMealPlanRequestDto request, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> GeneratePersonalizedMealPlanAsync(int userId, DateOnly planDate, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> GetPersonalizedMealPlanRecommendationsAsync(int userId, DateOnly planDate, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> GetWeeklyRecommendationsAsync(int userId, DateOnly weekStart, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> SaveWeeklyRecommendationsAsync(int userId, SaveWeeklyMealPlansRequestDto request, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> UpdateMealPlanAsync(int mealPlanId, UpdateMealPlanRequestDto request, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> DeleteMealPlanAsync(int mealPlanId, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> AddFoodToPlanAsync(int mealPlanId, AddMealPlanItemRequestDto request, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> RemoveFoodFromPlanAsync(int mealPlanDetailId, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> UpdateFoodInPlanAsync(int mealPlanDetailId, UpdateMealPlanItemRequestDto request, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> GetPlansByWeekAsync(int userId, DateOnly weekStart, CancellationToken cancellationToken = default);

    Task<MealPlanResultDto> SearchAsync(string keyword, CancellationToken cancellationToken = default);
}
