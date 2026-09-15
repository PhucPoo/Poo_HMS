using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class ProgressRepository : Repository<ProgressTracking>, IProgressRepository
{
    public ProgressRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByUserIdAsync - Load all progress records of a user ordered by date
    public async Task<IReadOnlyList<ProgressTracking>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(p => p.UserID == userId)
            .OrderByDescending(p => p.RecordedDate)
            .ToListAsync(cancellationToken);
    }

    // function GetByUserAndDateAsync - Find a progress record of a user on a specific date
    public async Task<ProgressTracking?> GetByUserAndDateAsync(int userId, DateOnly recordedDate, CancellationToken cancellationToken = default)
    {
        return await _dbSet.FirstOrDefaultAsync(
            p => p.UserID == userId && p.RecordedDate == recordedDate,
            cancellationToken);
    }

    // function GetLatestByUserIdAsync - Load the most recent progress record of a user
    public async Task<ProgressTracking?> GetLatestByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Where(p => p.UserID == userId)
            .OrderByDescending(p => p.RecordedDate)
            .FirstOrDefaultAsync(cancellationToken);
    }

    // function GetByUserAndDateRangeAsync - Load progress records of a user within a date range
    public async Task<IReadOnlyList<ProgressTracking>> GetByUserAndDateRangeAsync(
        int userId,
        DateOnly fromDate,
        DateOnly toDate,
        CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(p => p.UserID == userId && p.RecordedDate >= fromDate && p.RecordedDate <= toDate)
            .OrderBy(p => p.RecordedDate)
            .ToListAsync(cancellationToken);
    }
}
