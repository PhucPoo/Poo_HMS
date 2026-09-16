using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IProgressRepository : IRepository<ProgressTracking>
{
    Task<IReadOnlyList<ProgressTracking>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<ProgressTracking?> GetByUserAndDateAsync(int userId, DateOnly recordedDate, CancellationToken cancellationToken = default);

    Task<ProgressTracking?> GetLatestByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<ProgressTracking>> GetByUserAndDateRangeAsync(
        int userId,
        DateOnly fromDate,
        DateOnly toDate,
        CancellationToken cancellationToken = default);
}
