using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class RestaurantFood : BaseEntity
{
    public int RestaurantFoodID { get; set; }
    public int RestaurantID { get; set; }
    public int FoodID { get; set; }
    public decimal Price { get; set; }
    public bool IsAvailable { get; set; } = true;

    // Navigation
    public Restaurant Restaurant { get; set; } = null!;
    public Food Food { get; set; } = null!;
}
