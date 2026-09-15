using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class HealthProfileRepository : Repository<HealthProfile>, IHealthProfileRepository
{
    public HealthProfileRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByUserIdAsync - Find the unique health profile of a user
    public async Task<HealthProfile?> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet.FirstOrDefaultAsync(h => h.UserID == userId, cancellationToken);
    }

    // function ExistsByUserIdAsync - Check whether a user already has a health profile
    public async Task<bool> ExistsByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet.AnyAsync(h => h.UserID == userId, cancellationToken);
    }
}
