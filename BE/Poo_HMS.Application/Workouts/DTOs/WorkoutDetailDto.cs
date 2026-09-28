using System;

namespace Poo_HMS.Application.Workouts.DTOs
{
    public class WorkoutDetailDto
    {
        public int WorkoutDetailID { get; set; }
        public int ExerciseID { get; set; }
        public int? Sets { get; set; }
        public int? Reps { get; set; }
        public int? DurationMinutes { get; set; }
        public decimal? Calories { get; set; }

        // Optional exercise info
        public string? ExerciseName { get; set; }
        public string? MuscleGroup { get; set; }
        public string? Image { get; set; }
    }
}
