namespace Poo_HMS.Application.Notifications.DTOs;

public class NotificationSettingDto
{
    public int UserID { get; set; }
    public bool ReceiveHealthNotifications { get; set; } = true;
    public bool ReceiveCommunityNotifications { get; set; } = true;
    public bool ReceivePromotions { get; set; } = false;
}
