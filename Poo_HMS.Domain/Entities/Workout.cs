using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Workout : AuditableEntity
{
    public int WorkoutID { get; set; }
    public int UserID { get; set; }
    public DateOnly WorkoutDate { get; set; }
    public int DurationMinutes { get; set; }
    public decimal TotalCalories { get; set; }
    public string? Notes { get; set; }

    // Navigation
    public User User { get; set; } = null!;
    public ICollection<WorkoutDetail> WorkoutDetails { get; set; } = new List<WorkoutDetail>();
}
