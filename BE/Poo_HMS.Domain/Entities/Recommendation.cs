using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Recommendation : BaseEntity
{
    public int RecommendationID { get; set; }
    public int UserID { get; set; }
    public string Type { get; set; } = null!;
    public int? FoodID { get; set; }
    public int? ExerciseID { get; set; }
    public string? Reason { get; set; }
    public decimal? Score { get; set; }
    public string Status { get; set; } = "Pending";

    // Navigation
    public User User { get; set; } = null!;
    public Food? Food { get; set; }
    public Exercise? Exercise { get; set; }
}
