using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class WorkoutDetail : BaseEntity
{
    public int WorkoutDetailID { get; set; }
    public int WorkoutID { get; set; }
    public int ExerciseID { get; set; }
    public int? Sets { get; set; }
    public int? Reps { get; set; }
    public int? DurationMinutes { get; set; }
    public decimal? Calories { get; set; }

    // Navigation
    public Workout Workout { get; set; } = null!;
    public Exercise Exercise { get; set; } = null!;
}
