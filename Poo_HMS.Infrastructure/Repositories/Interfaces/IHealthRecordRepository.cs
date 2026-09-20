using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IHealthRecordRepository : IRepository<HealthRecord>
{
    Task<IReadOnlyList<HealthRecord>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<HealthRecord>> GetByUserIdBetweenAsync(int userId, DateTime from, DateTime to, CancellationToken cancellationToken = default);
}
