using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IMealPlanDetailRepository : IRepository<MealPlanDetail>
{
    Task<IReadOnlyList<MealPlanDetail>> GetByMealPlanIdAsync(int mealPlanId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<MealPlanDetail>> GetByMealPlanAndMealTypeAsync(
        int mealPlanId,
        string mealType,
        CancellationToken cancellationToken = default);
}
