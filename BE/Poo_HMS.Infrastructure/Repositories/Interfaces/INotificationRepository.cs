using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface INotificationRepository : IRepository<Notification>
{
    Task<IReadOnlyList<Notification>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Notification>> GetUnreadByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<int> CountUnreadByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Notification>> GetByUserAndTypeAsync(int userId, string type, CancellationToken cancellationToken = default);
}
