using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class MealPlan : AuditableEntity
{
    public int MealPlanID { get; set; }
    public int UserID { get; set; }
    public DateOnly PlanDate { get; set; }
    public decimal TotalCalories { get; set; }
    public decimal TotalProtein { get; set; }
    public decimal TotalCarb { get; set; }
    public decimal TotalFat { get; set; }
    public decimal? MealPlanScore { get; set; }
    public string? Notes { get; set; }
    public string Status { get; set; } = "Pending";
    public string? RejectionReason { get; set; }

    // Navigation
    public User User { get; set; } = null!;
    public ICollection<MealPlanDetail> MealPlanDetails { get; set; } = new List<MealPlanDetail>();
}
