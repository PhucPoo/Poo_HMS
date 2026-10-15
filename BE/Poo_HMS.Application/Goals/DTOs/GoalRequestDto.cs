namespace Poo_HMS.Application.Goals.DTOs;

public class GoalRequestDto
{
    public int UserID { get; set; }
    public decimal TargetWeightKg { get; set; }
    public DateTime? TargetDateUtc { get; set; }
    public List<string>? Conditions { get; set; }
    public string? ActivityLevel { get; set; }
}