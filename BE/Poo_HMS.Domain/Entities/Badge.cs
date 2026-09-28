using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Badge : BaseEntity
{
    public int BadgeID { get; set; }
    public string BadgeName { get; set; } = null!;
    public string? Description { get; set; }
    public string? Icon { get; set; }
    public string? Requirement { get; set; }

    // Navigation
    public ICollection<UserBadge> UserBadges { get; set; } = new List<UserBadge>();
}
