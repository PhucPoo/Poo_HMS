namespace Poo_HMS.Domain.Entities;

public class UserPoint
{
    public int UserPointID { get; set; }
    public int UserID { get; set; }
    public int TotalPoints { get; set; } = 0;
    public int WeeklyPoints { get; set; } = 0;
    public int MonthlyPoints { get; set; } = 0;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User User { get; set; } = null!;
}
