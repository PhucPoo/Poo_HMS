using System;

namespace Poo_HMS.Application.Exercises.DTOs
{
    public class ExerciseFilterDto
    {
        public string? Query { get; set; }
        public string? Type { get; set; }
        public string? Difficulty { get; set; }
        public decimal? MinCaloriesPerMinute { get; set; }
        public decimal? MaxCaloriesPerMinute { get; set; }
    }
}
