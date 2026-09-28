using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class HealthRecord : AuditableEntity
{
    public int HealthRecordID { get; set; }
    public int UserID { get; set; }
    public DateTime RecordDate { get; set; }
    public decimal? Weight { get; set; }
    public decimal? Height { get; set; }
    public decimal? BMI { get; set; }
    public decimal? SystolicBP { get; set; }
    public decimal? DiastolicBP { get; set; }
    public string? Notes { get; set; }

    public User User { get; set; } = null!;
}
