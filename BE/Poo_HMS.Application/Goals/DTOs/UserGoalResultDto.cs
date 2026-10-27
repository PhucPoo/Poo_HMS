namespace Poo_HMS.Application.Goals.DTOs;

public class UserGoalResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public UserGoalDto? Data { get; set; }
    public IReadOnlyList<GoalOptionDto>? Items { get; set; }
}
