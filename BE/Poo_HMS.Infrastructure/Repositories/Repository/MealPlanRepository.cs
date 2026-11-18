using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class MealPlanRepository : Repository<MealPlan>, IMealPlanRepository
{
    public MealPlanRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByUserIdAsync - Load all meal plans of a user ordered by date
    public async Task<IReadOnlyList<MealPlan>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(mp => mp.UserID == userId)
            .Include(mp => mp.MealPlanDetails)
                .ThenInclude(detail => detail.Food)
            .OrderByDescending(mp => mp.PlanDate)
            .ToListAsync(cancellationToken);
    }

    // function GetByUserAndDateAsync - Find a meal plan of a user on a specific date
    public async Task<MealPlan?> GetByUserAndDateAsync(int userId, DateOnly planDate, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(mp => mp.MealPlanDetails)
                .ThenInclude(detail => detail.Food)
            .FirstOrDefaultAsync(
                mp => mp.UserID == userId && mp.PlanDate == planDate,
                cancellationToken);
    }

    // function GetWithDetailsAsync - Load a meal plan with its food items
    public async Task<MealPlan?> GetWithDetailsAsync(int mealPlanId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(mp => mp.MealPlanDetails)
                .ThenInclude(d => d.Food)
            .FirstOrDefaultAsync(mp => mp.MealPlanID == mealPlanId, cancellationToken);
    }

    // function GetByUserAndDateRangeAsync - Load meal plans of a user within a date range
    public async Task<IReadOnlyList<MealPlan>> GetByUserAndDateRangeAsync(
        int userId,
        DateOnly fromDate,
        DateOnly toDate,
        CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(mp => mp.UserID == userId && mp.PlanDate >= fromDate && mp.PlanDate <= toDate)
            .Include(mp => mp.MealPlanDetails)
                .ThenInclude(detail => detail.Food)
            .AsSplitQuery()
            .OrderBy(mp => mp.PlanDate)
            .ToListAsync(cancellationToken);
    }
}
