namespace Poo_HMS.Application.Notifications.DTOs;

public class NotificationDetailDto
{
    public int NotificationID { get; set; }
    public int UserID { get; set; }
    public string Title { get; set; } = null!;
    public string Message { get; set; } = null!;
    public string Type { get; set; } = null!;
    public bool IsRead { get; set; }
    public DateTime CreatedAt { get; set; }
    // Notification entity uses BaseEntity (CreatedAt) only
}
