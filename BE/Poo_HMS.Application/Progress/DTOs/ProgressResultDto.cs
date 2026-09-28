namespace Poo_HMS.Application.Progress.DTOs;

public class ProgressResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = null!;
    public ProgressDto? Data { get; set; }
    public IReadOnlyList<ProgressDto>? Items { get; set; }
    public object? Stats { get; set; }
}
