namespace Poo_HMS.Domain.Entities;

public class UserChallenge
{
    public int UserChallengeID { get; set; }
    public int UserID { get; set; }
    public int ChallengeID { get; set; }
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
    public decimal Progress { get; set; } = 0;
    public string Status { get; set; } = "Joined";

    // Navigation
    public User User { get; set; } = null!;
    public Challenge Challenge { get; set; } = null!;
}
