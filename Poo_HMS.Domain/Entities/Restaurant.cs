using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Restaurant : BaseEntity
{
    public int RestaurantID { get; set; }
    public string RestaurantName { get; set; } = null!;
    public string Address { get; set; } = null!;
    public string? Phone { get; set; }
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }
    public decimal Rating { get; set; }
    public string? Image { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation
    public ICollection<RestaurantFood> RestaurantFoods { get; set; } = new List<RestaurantFood>();
}
