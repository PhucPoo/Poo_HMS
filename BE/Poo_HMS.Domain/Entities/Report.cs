using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Report : BaseEntity
{
    public int ReportID { get; set; }
    public int UserID { get; set; }
    public int? FoodID { get; set; }
    public string Reason { get; set; } = null!;
    public string Status { get; set; } = "Pending";
    public string? AdminNote { get; set; }
    public DateTime? ResolvedAt { get; set; }

    // Navigation
    public User User { get; set; } = null!;
    public Food? Food { get; set; }
}
