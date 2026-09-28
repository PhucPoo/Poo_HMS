using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class HealthRecordRepository : Repository<HealthRecord>, IHealthRecordRepository
{
    public HealthRecordRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByUserIdAsync - Get all health records of a user
    public async Task<IReadOnlyList<HealthRecord>> GetByUserIdAsync(
        int userId,
        CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Where(h => h.UserID == userId)
            .OrderByDescending(h => h.RecordDate)
            .ToListAsync(cancellationToken);
    }

    // function GetByUserIdBetweenAsync - Get health records of a user within a date range
    public async Task<IReadOnlyList<HealthRecord>> GetByUserIdBetweenAsync(
        int userId,
        DateTime from,
        DateTime to,
        CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Where(h =>
                h.UserID == userId &&
                h.RecordDate >= from &&
                h.RecordDate <= to)
            .OrderByDescending(h => h.RecordDate)
            .ToListAsync(cancellationToken);
    }
}