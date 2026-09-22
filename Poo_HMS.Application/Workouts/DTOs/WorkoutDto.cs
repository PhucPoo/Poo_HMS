using Poo_HMS.Domain.Common;
using System;
using System.Collections.Generic;

namespace Poo_HMS.Application.Workouts.DTOs
{
    public class WorkoutDto: AuditableEntity
    {
        public int WorkoutID { get; set; }
        public int UserID { get; set; }
        public DateOnly WorkoutDate { get; set; }
        public int DurationMinutes { get; set; }
        public decimal TotalCalories { get; set; }
        public string? Notes { get; set; }

        public List<WorkoutDetailDto> Details { get; set; } = new();

    }
}
