using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using System.Data;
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

    public Task<IDbContextTransaction> BeginSerializableTransactionAsync(CancellationToken cancellationToken = default) =>
        _context.Database.BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken);

    public async Task<IReadOnlyList<MealPlan>> GetPendingForCleanupAsync(CancellationToken cancellationToken = default)
    {
        // Update locks prevent concurrent cleanup requests from selecting the same rows for deletion.
        return await _dbSet
            .FromSqlRaw("SELECT * FROM [MealPlans] WITH (UPDLOCK, HOLDLOCK) WHERE LOWER([Status]) = 'pending'")
            .AsNoTracking()
            .ToListAsync(cancellationToken);
    }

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

    public async Task<MealPlan?> GetByUserAndDateAsync(int userId, DateOnly planDate, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(mp => mp.MealPlanDetails)
                .ThenInclude(detail => detail.Food)
            .FirstOrDefaultAsync(
                mp => mp.UserID == userId && mp.PlanDate == planDate,
                cancellationToken);
    }

    public async Task<MealPlan?> GetWithDetailsAsync(int mealPlanId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(mp => mp.MealPlanDetails)
                .ThenInclude(d => d.Food)
            .FirstOrDefaultAsync(mp => mp.MealPlanID == mealPlanId, cancellationToken);
    }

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
