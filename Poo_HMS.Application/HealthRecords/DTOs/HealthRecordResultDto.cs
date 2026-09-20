namespace Poo_HMS.Application.HealthRecords.DTOs;

public class HealthRecordResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = null!;
    public HealthRecordDto? Data { get; set; }
    public IReadOnlyList<HealthRecordDto>? Items { get; set; }
    public object? Stats { get; set; }
}
