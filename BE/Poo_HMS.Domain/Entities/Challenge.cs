using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Challenge : BaseEntity
{
    public int ChallengeID { get; set; }
    public string ChallengeName { get; set; } = null!;
    public string? Description { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public int? MaxMembers { get; set; }
    public string Status { get; set; } = "Upcoming";

    // Navigation
    public ICollection<UserChallenge> UserChallenges { get; set; } = new List<UserChallenge>();
}
