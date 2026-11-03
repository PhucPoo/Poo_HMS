using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class MealPlanDetail : BaseEntity
{
    public int MealPlanDetailID { get; set; }
    public int MealPlanID { get; set; }
    public int FoodID { get; set; }
    public string MealType { get; set; } = null!;
    public decimal Quantity { get; set; } = 1;

    // Navigation
    public MealPlan MealPlan { get; set; } = null!;
    public Food Food { get; set; } = null!;
}
