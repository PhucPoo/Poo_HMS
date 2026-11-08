using Poo_HMS.Application.Notifications.DTOs;
using Poo_HMS.Application.Notifications.Interfaces;
using Poo_HMS.Infrastructure.Repositories.Interfaces;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Application.Notifications.Services;

public class NotificationService : INotificationService
{
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;

    public NotificationService(INotificationRepository notificationRepository, IUserRepository userRepository)
    {
        _notificationRepository = notificationRepository;
        _userRepository = userRepository;
    }

    public async Task<NotificationResultDto> GetNotificationsAsync(int userId, CancellationToken cancellationToken = default)
    {
        var expiredReadNotifications = await _notificationRepository.FindAsync(
            notification => notification.UserID == userId &&
                notification.IsRead &&
                notification.ReadAt.HasValue &&
                notification.ReadAt.Value <= DateTime.UtcNow.AddDays(-1),
            cancellationToken);
        if (expiredReadNotifications.Count > 0)
        {
            _notificationRepository.RemoveRange(expiredReadNotifications);
            await _notificationRepository.SaveChangesAsync(cancellationToken);
        }

        var items = await _notificationRepository.GetByUserIdAsync(userId, cancellationToken);
        var dtos = items.Select(MapToDto).ToList();
        return new NotificationResultDto { Success = true, Message = $"Retrieved {dtos.Count} notification(s).", Items = dtos };
    }

    public async Task<NotificationResultDto> GetUnreadNotificationsAsync(int userId, CancellationToken cancellationToken = default)
    {
        var items = await _notificationRepository.GetUnreadByUserIdAsync(userId, cancellationToken);
        var dtos = items.Select(MapToDto).ToList();
        return new NotificationResultDto { Success = true, Message = $"Retrieved {dtos.Count} unread notification(s).", Items = dtos };
    }

    public async Task<int> CountUnreadAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _notificationRepository.CountUnreadByUserIdAsync(userId, cancellationToken);
    }

    public async Task<NotificationResultDto> GetNotificationDetailAsync(int notificationId, CancellationToken cancellationToken = default)
    {
        var n = await _notificationRepository.GetByIdAsync(notificationId, cancellationToken);
        if (n == null) return new NotificationResultDto { Success = false, Message = "Notification not found." };
        var detail = new NotificationDetailDto
        {
            NotificationID = n.NotificationID,
            UserID = n.UserID,
            Title = n.Title,
            Message = n.Message,
            Type = n.Type,
            IsRead = n.IsRead,
            CreatedAt = n.CreatedAt
        };
        return new NotificationResultDto { Success = true, Message = "Notification detail.", Detail = detail };
    }

    public async Task<NotificationResultDto> MarkAsReadAsync(int notificationId, CancellationToken cancellationToken = default)
    {
        var n = await _notificationRepository.GetByIdAsync(notificationId, cancellationToken);
        if (n == null) return new NotificationResultDto { Success = false, Message = "Notification not found." };
        n.IsRead = true;
        n.ReadAt = DateTime.UtcNow;
        _notificationRepository.Update(n);
        await _notificationRepository.SaveChangesAsync(cancellationToken);
        return new NotificationResultDto { Success = true, Message = "Marked as read.", Data = MapToDto(n) };
    }

    public async Task<NotificationResultDto> MarkAllAsReadAsync(int userId, CancellationToken cancellationToken = default)
    {
        var items = await _notificationRepository.GetUnreadByUserIdAsync(userId, cancellationToken);
        foreach (var n in items)
        {
            n.IsRead = true;
            n.ReadAt = DateTime.UtcNow;
            _notificationRepository.Update(n);
        }
        await _notificationRepository.SaveChangesAsync(cancellationToken);
        return new NotificationResultDto { Success = true, Message = "All notifications marked as read." };
    }

    public async Task<NotificationResultDto> DeleteNotificationAsync(int notificationId, CancellationToken cancellationToken = default)
    {
        var n = await _notificationRepository.GetByIdAsync(notificationId, cancellationToken);
        if (n == null) return new NotificationResultDto { Success = false, Message = "Notification not found." };
        _notificationRepository.Remove(n);
        await _notificationRepository.SaveChangesAsync(cancellationToken);
        return new NotificationResultDto { Success = true, Message = "Notification deleted." };
    }

    public async Task<NotificationResultDto> CreateSystemNotificationAsync(CreateNotificationDto dto, CancellationToken cancellationToken = default)
    {
        var n = new Notification
        {
            UserID = dto.UserID,
            Title = dto.Title,
            Message = dto.Message,
            Type = dto.Type,
            IsRead = false
        };
        await _notificationRepository.AddAsync(n, cancellationToken);
        await _notificationRepository.SaveChangesAsync(cancellationToken);
        return new NotificationResultDto { Success = true, Message = "System notification created.", Data = MapToDto(n) };
    }

    public async Task<NotificationResultDto> UpdateSystemNotificationAsync(int notificationId, UpdateNotificationDto dto, CancellationToken cancellationToken = default)
    {
        var n = await _notificationRepository.GetByIdAsync(notificationId, cancellationToken);
        if (n == null) return new NotificationResultDto { Success = false, Message = "Notification not found." };
        if (dto.Title != null) n.Title = dto.Title;
        if (dto.Message != null) n.Message = dto.Message;
        if (dto.IsRead.HasValue) n.IsRead = dto.IsRead.Value;
        _notificationRepository.Update(n);
        await _notificationRepository.SaveChangesAsync(cancellationToken);
        return new NotificationResultDto { Success = true, Message = "Notification updated.", Data = MapToDto(n) };
    }

    public async Task<NotificationResultDto> SendNotificationAsync(CreateNotificationDto dto, CancellationToken cancellationToken = default)
    {
        // For simplicity: create and persist notification. Actual push/send integration is out of scope.
        var user = await _userRepository.GetByIdAsync(dto.UserID, cancellationToken);
        if (user == null) return new NotificationResultDto { Success = false, Message = "User not found." };
        var n = new Notification
        {
            UserID = dto.UserID,
            Title = dto.Title,
            Message = dto.Message,
            Type = dto.Type,
            IsRead = false
        };
        await _notificationRepository.AddAsync(n, cancellationToken);
        await _notificationRepository.SaveChangesAsync(cancellationToken);
        return new NotificationResultDto { Success = true, Message = "Notification sent.", Data = MapToDto(n) };
    }

    public async Task<NotificationResultDto> GetStatisticsAsync(CancellationToken cancellationToken = default)
    {
        var all = await _notificationRepository.GetAllAsync(cancellationToken);
        var total = all.Count;
        var read = all.Count(n => n.IsRead);
        var unread = total - read;
        var stats = new NotificationStatisticsDto { TotalSent = total, TotalRead = read, TotalUnread = unread };
        return new NotificationResultDto { Success = true, Message = "Notification statistics.", Statistics = stats };
    }

    private static NotificationDto MapToDto(Notification n)
    {
        return new NotificationDto
        {
            NotificationID = n.NotificationID,
            UserID = n.UserID,
            Title = n.Title,
            Message = n.Message,
            Type = n.Type,
            IsRead = n.IsRead,
            CreatedAt = n.CreatedAt,
            ReadAt = n.ReadAt
        };
    }
}
