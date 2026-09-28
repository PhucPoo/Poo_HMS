using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class MealPlanDetail : BaseEntity
{
    public int MealPlanDetailID { get; set; }
    public int MealPlanID { get; set; }
    public int FoodID { get; set; }
    public string MealType { get; set; } = null!;
    public decimal Quantity { get; set; } = 1;
    public decimal? Calories { get; set; }
    public decimal? Protein { get; set; }
    public decimal? Carb { get; set; }
    public decimal? Fat { get; set; }

    // Navigation
    public MealPlan MealPlan { get; set; } = null!;
    public Food Food { get; set; } = null!;
}
