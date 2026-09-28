namespace Poo_HMS.Application.HealthProfiles.DTOs;

public class CreateHealthProfileRequestDto
{
    public int Age { get; set; }
    public string Gender { get; set; } = null!;
    public decimal Height { get; set; }
    public decimal Weight { get; set; }
    public string ActivityLevel { get; set; } = "Sedentary";
}
