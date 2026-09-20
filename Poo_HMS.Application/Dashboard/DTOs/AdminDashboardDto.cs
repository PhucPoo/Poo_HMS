namespace Poo_HMS.Application.Dashboard.DTOs;

public class AdminDashboardDto
{
    public int TotalUsers { get; set; }
    public int TotalFoods { get; set; }
    public int TotalMealPlans { get; set; }
    public int TotalExercises { get; set; }
    public int TotalWorkouts { get; set; }
    public int TotalHealthProfiles { get; set; }
    public decimal? AverageBmi { get; set; }
}
