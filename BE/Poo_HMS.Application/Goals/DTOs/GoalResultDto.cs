namespace Poo_HMS.Application.Goals.DTOs;

public class GoalResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public GoalSuggestionDto? Data { get; set; }
}