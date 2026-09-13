using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class EventRSVP : BaseEntity
{
    public int EventRSVPID { get; set; }
    public int EventID { get; set; }
    public int UserID { get; set; }
    public string RSVPStatus { get; set; } = "Going";

    // Navigation
    public Event Event { get; set; } = null!;
    public User User { get; set; } = null!;
}
