using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class MealPlanDetailRepository : Repository<MealPlanDetail>, IMealPlanDetailRepository
{
    public MealPlanDetailRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByMealPlanIdAsync - Load all items of a meal plan with food details
    public async Task<IReadOnlyList<MealPlanDetail>> GetByMealPlanIdAsync(int mealPlanId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Include(d => d.Food)
            .Where(d => d.MealPlanID == mealPlanId)
            .ToListAsync(cancellationToken);
    }

    // function GetByMealPlanAndMealTypeAsync - Load meal plan items by meal type (breakfast, lunch, ...)
    public async Task<IReadOnlyList<MealPlanDetail>> GetByMealPlanAndMealTypeAsync(
        int mealPlanId,
        string mealType,
        CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Include(d => d.Food)
            .Where(d => d.MealPlanID == mealPlanId && d.MealType == mealType)
            .ToListAsync(cancellationToken);
    }
}
