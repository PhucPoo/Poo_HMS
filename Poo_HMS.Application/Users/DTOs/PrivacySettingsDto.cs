namespace Poo_HMS.Application.Users.DTOs;

public class PrivacySettingsDto
{
    public int UserID { get; set; }
    public bool IsProfilePublic { get; set; } = true;
    public bool ShowHealthMetrics { get; set; } = false;
    public bool ShowActivityLogs { get; set; } = true;
    public bool AllowFriendRequests { get; set; } = true;
}
