namespace Poo_HMS.Application.Progress.DTOs;

public class ProgressDto
{
    public int ProgressID { get; set; }
    public int UserID { get; set; }
    public DateOnly RecordedDate { get; set; }
    public decimal Weight { get; set; }
    public decimal? BMI { get; set; }
    public decimal? BodyFat { get; set; }
    public int? Steps { get; set; }
    public decimal? CaloriesBurned { get; set; }
    public string? Notes { get; set; }
}
