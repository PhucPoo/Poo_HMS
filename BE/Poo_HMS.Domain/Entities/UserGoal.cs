using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class UserGoal : BaseEntity
{
    public int UserGoalID { get; set; }
    public int UserID { get; set; }
    public int GoalID { get; set; }
    public decimal? TargetCalories { get; set; }
    public decimal? TargetWeightKg { get; set; }
    public decimal? ProteinPercent { get; set; }
    public decimal? CarbPercent { get; set; }
    public decimal? FatPercent { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }
    public string Status { get; set; } = "Active";

    // Navigation
    public User User { get; set; } = null!;
    public Goal Goal { get; set; } = null!;
}
