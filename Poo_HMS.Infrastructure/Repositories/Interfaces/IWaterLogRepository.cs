using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IWaterLogRepository : IRepository<WaterLog>
{
    Task<IReadOnlyList<WaterLog>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<WaterLog>> GetByUserAndDateAsync(int userId, DateOnly logDate, CancellationToken cancellationToken = default);

    Task<int> GetTotalAmountByUserAndDateAsync(int userId, DateOnly logDate, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<WaterLog>> GetByUserAndDateRangeAsync(
        int userId,
        DateOnly fromDate,
        DateOnly toDate,
        CancellationToken cancellationToken = default);
}
