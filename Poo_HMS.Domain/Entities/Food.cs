using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Food : AuditableEntity
{
    public int FoodID { get; set; }
    public int CategoryID { get; set; }
    public string FoodName { get; set; } = null!;
    public string? Description { get; set; }
    public decimal Calories { get; set; }
    public decimal Protein { get; set; }
    public decimal Carb { get; set; }
    public decimal Fat { get; set; }
    public decimal? Fiber { get; set; }
    public decimal? VitaminA { get; set; }
    public decimal? VitaminC { get; set; }
    public decimal? VitaminD { get; set; }
    public decimal? Calcium { get; set; }
    public decimal? Iron { get; set; }
    public decimal? Zinc { get; set; }
    public decimal? Magnesium { get; set; }
    public string? Image { get; set; }
    public int? CookingTime { get; set; }
    public string? Difficulty { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation
    public FoodCategory FoodCategory { get; set; } = null!;
    public ICollection<FoodIngredient> FoodIngredients { get; set; } = new List<FoodIngredient>();
    public ICollection<MealPlanDetail> MealPlanDetails { get; set; } = new List<MealPlanDetail>();
    public ICollection<FavoriteFood> FavoriteFoods { get; set; } = new List<FavoriteFood>();
    public ICollection<Review> Reviews { get; set; } = new List<Review>();
    public ICollection<Report> Reports { get; set; } = new List<Report>();
    public ICollection<RestaurantFood> RestaurantFoods { get; set; } = new List<RestaurantFood>();
    public ICollection<Recommendation> Recommendations { get; set; } = new List<Recommendation>();
}
