using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Review : AuditableEntity
{
    public int ReviewID { get; set; }
    public int UserID { get; set; }
    public int FoodID { get; set; }
    public int Rating { get; set; }
    public string? Comment { get; set; }
    public string Status { get; set; } = "Visible";

    // Navigation
    public User User { get; set; } = null!;
    public Food Food { get; set; } = null!;
}
