using Poo_HMS.Application.Notifications.DTOs;

namespace Poo_HMS.Application.Notifications.Interfaces;

public interface INotificationService
{
    Task<NotificationResultDto> GetNotificationsAsync(int userId, CancellationToken cancellationToken = default);

    Task<NotificationResultDto> GetUnreadNotificationsAsync(int userId, CancellationToken cancellationToken = default);

    Task<int> CountUnreadAsync(int userId, CancellationToken cancellationToken = default);

    Task<NotificationResultDto> GetNotificationDetailAsync(int notificationId, CancellationToken cancellationToken = default);

    Task<NotificationResultDto> MarkAsReadAsync(int notificationId, CancellationToken cancellationToken = default);

    Task<NotificationResultDto> MarkAllAsReadAsync(int userId, CancellationToken cancellationToken = default);

    Task<NotificationResultDto> DeleteNotificationAsync(int notificationId, CancellationToken cancellationToken = default);

    // Admin
    Task<NotificationResultDto> CreateSystemNotificationAsync(CreateNotificationDto dto, CancellationToken cancellationToken = default);

    Task<NotificationResultDto> UpdateSystemNotificationAsync(int notificationId, UpdateNotificationDto dto, CancellationToken cancellationToken = default);

    Task<NotificationResultDto> SendNotificationAsync(CreateNotificationDto dto, CancellationToken cancellationToken = default);

    Task<NotificationResultDto> GetStatisticsAsync(CancellationToken cancellationToken = default);
}
