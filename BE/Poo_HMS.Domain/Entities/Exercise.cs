using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Exercise : AuditableEntity
{
    public int ExerciseID { get; set; }
    public string ExerciseName { get; set; } = null!;
    public string? Description { get; set; }
    public string MuscleGroup { get; set; } = null!;
    public decimal CaloriesPerMinute { get; set; }
    public string? Difficulty { get; set; }
    public string? Image { get; set; }
    public string? Link { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation
    public ICollection<WorkoutDetail> WorkoutDetails { get; set; } = new List<WorkoutDetail>();
    public ICollection<Recommendation> Recommendations { get; set; } = new List<Recommendation>();
}
