using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class ProgressTracking : BaseEntity
{
    public int ProgressID { get; set; }
    public int UserID { get; set; }
    public decimal Weight { get; set; }
    public decimal? BMI { get; set; }
    public decimal? BodyFat { get; set; }
    public int? Steps { get; set; }
    public decimal? CaloriesBurned { get; set; }
    public DateOnly RecordedDate { get; set; }
    public string? Notes { get; set; }

    // Navigation
    public User User { get; set; } = null!;
}
