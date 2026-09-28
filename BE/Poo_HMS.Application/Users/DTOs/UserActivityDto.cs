namespace Poo_HMS.Application.Users.DTOs;

public class UserActivityDto
{
    public int UserID { get; set; }
    public string FullName { get; set; } = null!;
    public string Email { get; set; } = null!;
    public int TotalPoints { get; set; }
    public int WeeklyPoints { get; set; }
    public int MonthlyPoints { get; set; }
    public int WorkoutCount { get; set; }
    public int MealPlanCount { get; set; }
    public int ProgressTrackingCount { get; set; }
    public int WaterLogCount { get; set; }
    public int PostCount { get; set; }
    public int CommentCount { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
