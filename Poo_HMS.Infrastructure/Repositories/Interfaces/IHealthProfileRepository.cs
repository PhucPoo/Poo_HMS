using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IHealthProfileRepository : IRepository<HealthProfile>
{
    Task<HealthProfile?> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<bool> ExistsByUserIdAsync(int userId, CancellationToken cancellationToken = default);
}
