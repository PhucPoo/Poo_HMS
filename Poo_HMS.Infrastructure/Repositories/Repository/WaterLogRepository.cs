using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class WaterLogRepository : Repository<WaterLog>, IWaterLogRepository
{
    public WaterLogRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByUserIdAsync - Load all water logs of a user ordered by date
    public async Task<IReadOnlyList<WaterLog>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(w => w.UserID == userId)
            .OrderByDescending(w => w.LogDate)
            .ToListAsync(cancellationToken);
    }

    // function GetByUserAndDateAsync - Load water logs of a user on a specific date
    public async Task<IReadOnlyList<WaterLog>> GetByUserAndDateAsync(int userId, DateOnly logDate, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(w => w.UserID == userId && w.LogDate == logDate)
            .ToListAsync(cancellationToken);
    }

    // function GetTotalAmountByUserAndDateAsync - Sum water intake (ml) of a user on a specific date
    public async Task<int> GetTotalAmountByUserAndDateAsync(int userId, DateOnly logDate, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Where(w => w.UserID == userId && w.LogDate == logDate)
            .SumAsync(w => w.AmountML, cancellationToken);
    }

    // function GetByUserAndDateRangeAsync - Load water logs of a user within a date range
    public async Task<IReadOnlyList<WaterLog>> GetByUserAndDateRangeAsync(
        int userId,
        DateOnly fromDate,
        DateOnly toDate,
        CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(w => w.UserID == userId && w.LogDate >= fromDate && w.LogDate <= toDate)
            .OrderBy(w => w.LogDate)
            .ToListAsync(cancellationToken);
    }
}
