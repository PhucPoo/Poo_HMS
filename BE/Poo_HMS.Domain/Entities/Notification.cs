using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Notification : BaseEntity
{
    public int NotificationID { get; set; }
    public int UserID { get; set; }
    public string Title { get; set; } = null!;
    public string Message { get; set; } = null!;
    public string Type { get; set; } = null!;
    public bool IsRead { get; set; }
    public DateTime? ReadAt { get; set; }

    // Navigation
    public User User { get; set; } = null!;
}
