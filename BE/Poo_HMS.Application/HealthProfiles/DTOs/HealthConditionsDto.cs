namespace Poo_HMS.Application.HealthProfiles.DTOs;

public class HealthConditionsDto
{
    public List<HealthConditionOptionDto> SelectedAllergies { get; set; } = [];
    public List<HealthConditionOptionDto> SelectedDiseases { get; set; } = [];
    public List<int> SelectedAllergyIds { get; set; } = [];
    public List<int> SelectedDiseaseIds { get; set; } = [];
}
