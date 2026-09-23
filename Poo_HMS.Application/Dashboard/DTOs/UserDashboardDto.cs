using Poo_HMS.Application.HealthProfiles.DTOs;
using Poo_HMS.Application.MealPlans.DTOs;

namespace Poo_HMS.Application.Dashboard.DTOs;

public class UserDashboardDto
{
    public HealthProfileDto? HealthProfile { get; set; }
    public decimal? CurrentWeight { get; set; }
    public decimal? CurrentBmi { get; set; }
    public decimal? Tdee { get; set; }
    public MealPlanDto? TodayMealPlan { get; set; }
    public object? Notifications { get; set; }
}
