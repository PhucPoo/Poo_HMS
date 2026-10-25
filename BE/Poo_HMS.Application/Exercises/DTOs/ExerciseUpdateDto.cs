using System;

namespace Poo_HMS.Application.Exercises.DTOs
{
    public class ExerciseUpdateDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string MuscleGroup { get; set; } = string.Empty;
        public string? Difficulty { get; set; }
        public string? Description { get; set; }
        public decimal CaloriesPerMinute { get; set; }
        public string? Image { get; set; }
        public string? Link { get; set; }
        public bool IsActive { get; set; }
    }
}
