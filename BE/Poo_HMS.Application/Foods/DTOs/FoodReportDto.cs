namespace Poo_HMS.Application.Foods.DTOs;

public class FoodReportDto
{
    public int ReportID { get; set; }
    public int UserID { get; set; }
    public string UserName { get; set; } = null!;
    public int? FoodID { get; set; }
    public string? FoodName { get; set; }
    public string Reason { get; set; } = null!;
    public string Status { get; set; } = null!;
    public string? AdminNote { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? ResolvedAt { get; set; }
}
