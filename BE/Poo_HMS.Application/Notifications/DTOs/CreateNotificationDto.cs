namespace Poo_HMS.Application.Notifications.DTOs;

public class CreateNotificationDto
{
    public int UserID { get; set; }
    public string Title { get; set; } = null!;
    public string Message { get; set; } = null!;
    public string Type { get; set; } = "General";
}
