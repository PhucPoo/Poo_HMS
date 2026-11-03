namespace Poo_HMS.Application.HealthProfiles.DTOs;

public class HealthConditionsResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = null!;
    public HealthConditionsDto? Data { get; set; }
}
