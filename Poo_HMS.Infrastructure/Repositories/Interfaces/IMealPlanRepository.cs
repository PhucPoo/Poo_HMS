using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IMealPlanRepository : IRepository<MealPlan>
{
    Task<IReadOnlyList<MealPlan>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<MealPlan?> GetByUserAndDateAsync(int userId, DateOnly planDate, CancellationToken cancellationToken = default);

    Task<MealPlan?> GetWithDetailsAsync(int mealPlanId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<MealPlan>> GetByUserAndDateRangeAsync(
        int userId,
        DateOnly fromDate,
        DateOnly toDate,
        CancellationToken cancellationToken = default);
}
