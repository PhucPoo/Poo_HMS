using Poo_HMS.Application.Nutrition.DTOs;

namespace Poo_HMS.Application.Nutrition.Interfaces;

public interface INutritionService
{
    Task<NutritionResultDto> GetFoodNutritionAsync(int foodId, CancellationToken cancellationToken = default);

    Task<NutritionResultDto> CalculateDailyNeedsAsync(int userId, CancellationToken cancellationToken = default);

    Task<NutritionResultDto> GetDailySummaryAsync(int userId, IEnumerable<ConsumptionItemDto> consumedItems, CancellationToken cancellationToken = default);

    Task<NutritionResultDto> CalculateMealNutritionAsync(IEnumerable<ConsumptionItemDto> items, CancellationToken cancellationToken = default);
}
