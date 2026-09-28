using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class RecommendationRepository : Repository<Recommendation>, IRecommendationRepository
{
    public RecommendationRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByUserIdAsync - Load all recommendations of a user ordered by newest first
    public async Task<IReadOnlyList<Recommendation>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(r => r.UserID == userId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    // function GetPendingByUserIdAsync - Load pending recommendations of a user
    public async Task<IReadOnlyList<Recommendation>> GetPendingByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(r => r.UserID == userId && r.Status == "Pending")
            .OrderByDescending(r => r.Score)
            .ToListAsync(cancellationToken);
    }

    // function GetByUserAndTypeAsync - Load recommendations of a user by type (Food, Exercise)
    public async Task<IReadOnlyList<Recommendation>> GetByUserAndTypeAsync(int userId, string type, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(r => r.UserID == userId && r.Type == type)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    // function GetWithDetailsAsync - Load a recommendation with food and exercise details
    public async Task<Recommendation?> GetWithDetailsAsync(int recommendationId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(r => r.Food)
            .Include(r => r.Exercise)
            .FirstOrDefaultAsync(r => r.RecommendationID == recommendationId, cancellationToken);
    }
}
