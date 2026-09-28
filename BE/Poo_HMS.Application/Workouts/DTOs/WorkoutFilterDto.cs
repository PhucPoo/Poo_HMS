using System;

namespace Poo_HMS.Application.Workouts.DTOs
{
    public class WorkoutFilterDto
    {
        public int? UserID { get; set; }
        public DateOnly? FromDate { get; set; }
        public DateOnly? ToDate { get; set; }
        public int? MinDurationMinutes { get; set; }
        public int? MaxDurationMinutes { get; set; }
    }
}
