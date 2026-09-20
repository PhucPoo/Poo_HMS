namespace Poo_HMS.Application.Foods.DTOs;

public class FoodReviewDto
{
    public int ReviewID { get; set; }
    public int UserID { get; set; }
    public string UserName { get; set; } = null!;
    public int FoodID { get; set; }
    public string FoodName { get; set; } = null!;
    public int Rating { get; set; }
    public string? Comment { get; set; }
    public string Status { get; set; } = null!;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
