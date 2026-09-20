namespace Poo_HMS.Application.Notifications.DTOs;

public class NotificationResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = null!;
    public NotificationDto? Data { get; set; }
    public NotificationDetailDto? Detail { get; set; }
    public IReadOnlyList<NotificationDto>? Items { get; set; }
    public NotificationSettingDto? Settings { get; set; }
    public NotificationStatisticsDto? Statistics { get; set; }
}
