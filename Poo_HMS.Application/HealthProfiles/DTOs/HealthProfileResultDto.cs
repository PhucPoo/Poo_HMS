namespace Poo_HMS.Application.HealthProfiles.DTOs;

public class HealthProfileResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = null!;
    public HealthProfileDto? Data { get; set; }
    public IReadOnlyList<HealthProfileDto>? Items { get; set; }
    public decimal? CalculatedProteinGrams { get; set; }
    public decimal? CalculatedCarbGrams { get; set; }
    public decimal? CalculatedFatGrams { get; set; }
}
