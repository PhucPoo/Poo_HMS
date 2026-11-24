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

    public async Task<IReadOnlyList<Recommendation>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(r => r.UserID == userId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Recommendation>> GetPendingByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(r => r.UserID == userId && r.Status == "Pending")
            .OrderByDescending(r => r.Score)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Recommendation>> GetByUserAndTypeAsync(int userId, string type, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(r => r.UserID == userId && r.Type == type)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<Recommendation?> GetWithDetailsAsync(int recommendationId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(r => r.Food)
            .Include(r => r.Exercise)
            .FirstOrDefaultAsync(r => r.RecommendationID == recommendationId, cancellationToken);
    }
}
