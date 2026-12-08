using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class FavoriteFood : BaseEntity
{
    public int FavoriteFoodID { get; set; }
    public int UserID { get; set; }
    public int? FoodID { get; set; }
    public string? PreferenceName { get; set; }
    public string? NormalizedPreferenceName { get; set; }

    // Navigation
    public User User { get; set; } = null!;
    public Food? Food { get; set; }
}
