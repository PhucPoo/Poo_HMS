namespace Poo_HMS.Domain.Entities;

public class UserBadge
{
    public int UserBadgeID { get; set; }
    public int UserID { get; set; }
    public int BadgeID { get; set; }
    public DateTime EarnedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User User { get; set; } = null!;
    public Badge Badge { get; set; } = null!;
}
