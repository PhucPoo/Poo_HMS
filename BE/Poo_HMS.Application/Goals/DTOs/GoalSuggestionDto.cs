namespace Poo_HMS.Application.Goals.DTOs;

public class GoalSuggestionDto
{
    public decimal CurrentWeightKg { get; set; }
    public decimal TargetWeightKg { get; set; }
    public int DaysUntilTarget { get; set; }
    public decimal EstimatedWeeklyWeightChangeKg { get; set; }
    public decimal DailyCaloriesTarget { get; set; }
    public int RecommendedWaterMlPerDay { get; set; }
    public decimal ProteinGramsPerDay { get; set; }
    public decimal CarbGramsPerDay { get; set; }
    public decimal FatGramsPerDay { get; set; }
    public string? Notes { get; set; }
}