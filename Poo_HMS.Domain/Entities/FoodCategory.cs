using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class FoodCategory : BaseEntity
{
    public int CategoryID { get; set; }
    public string CategoryName { get; set; } = null!;
    public string? Description { get; set; }

    // Navigation
    public ICollection<Food> Foods { get; set; } = new List<Food>();
}
