using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Event : BaseEntity
{
    public int EventID { get; set; }
    public string EventName { get; set; } = null!;
    public string? Description { get; set; }
    public DateTime EventDate { get; set; }
    public string? Location { get; set; }
    public int? MaxParticipants { get; set; }
    public string? Image { get; set; }
    public string Status { get; set; } = "Upcoming";

    // Navigation
    public ICollection<EventRSVP> EventRSVPs { get; set; } = new List<EventRSVP>();
}
