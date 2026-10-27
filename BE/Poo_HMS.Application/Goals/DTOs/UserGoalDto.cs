namespace Poo_HMS.Application.Goals.DTOs;

public class UserGoalDto
{
    public int UserGoalID { get; set; }
    public int GoalID { get; set; }
    public string GoalName { get; set; } = string.Empty;
    public decimal? TargetWeightKg { get; set; }
    public decimal? TargetCalories { get; set; }
    public decimal? ProteinPercent { get; set; }
    public decimal? CarbPercent { get; set; }
    public decimal? FatPercent { get; set; }
    public DateOnly StartDate { get; set; }
}
