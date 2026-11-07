namespace Poo_HMS.Application.HealthProfiles.DTOs;

public class HealthConditionCatalogResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = null!;
    public IReadOnlyList<HealthConditionCatalogItemDto> Items { get; set; } = [];
    public HealthConditionCatalogItemDto? Item { get; set; }
}
