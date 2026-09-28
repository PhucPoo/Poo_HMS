using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IRecommendationRepository : IRepository<Recommendation>
{
    Task<IReadOnlyList<Recommendation>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Recommendation>> GetPendingByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Recommendation>> GetByUserAndTypeAsync(int userId, string type, CancellationToken cancellationToken = default);

    Task<Recommendation?> GetWithDetailsAsync(int recommendationId, CancellationToken cancellationToken = default);
}
