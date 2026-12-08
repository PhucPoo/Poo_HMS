namespace Poo_HMS.Application.MealPlans.DTOs;

public class SaveWeeklyMealPlansRequestDto
{
    public DateOnly WeekStart { get; set; }
    public List<CreateMealPlanRequestDto>? Plans { get; set; }
}
