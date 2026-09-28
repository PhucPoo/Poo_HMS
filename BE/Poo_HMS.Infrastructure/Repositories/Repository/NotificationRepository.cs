using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class NotificationRepository : Repository<Notification>, INotificationRepository
{
    public NotificationRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByUserIdAsync - Load all notifications of a user ordered by newest first
    public async Task<IReadOnlyList<Notification>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(n => n.UserID == userId)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    // function GetUnreadByUserIdAsync - Load unread notifications of a user
    public async Task<IReadOnlyList<Notification>> GetUnreadByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(n => n.UserID == userId && !n.IsRead)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    // function CountUnreadByUserIdAsync - Count unread notifications of a user
    public async Task<int> CountUnreadByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet.CountAsync(n => n.UserID == userId && !n.IsRead, cancellationToken);
    }

    // function GetByUserAndTypeAsync - Load notifications of a user by type
    public async Task<IReadOnlyList<Notification>> GetByUserAndTypeAsync(int userId, string type, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(n => n.UserID == userId && n.Type == type)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync(cancellationToken);
    }
}
