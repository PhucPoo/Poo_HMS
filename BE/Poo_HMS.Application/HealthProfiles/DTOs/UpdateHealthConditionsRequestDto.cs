namespace Poo_HMS.Application.HealthProfiles.DTOs;

public class UpdateHealthConditionsRequestDto
{
    public List<int> AllergyIds { get; set; } = [];
    public List<int> DiseaseIds { get; set; } = [];
}
