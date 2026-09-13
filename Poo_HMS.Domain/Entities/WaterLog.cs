using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class WaterLog : BaseEntity
{
    public int WaterLogID { get; set; }
    public int UserID { get; set; }
    public DateOnly LogDate { get; set; }
    public int AmountML { get; set; }

    // Navigation
    public User User { get; set; } = null!;
}
