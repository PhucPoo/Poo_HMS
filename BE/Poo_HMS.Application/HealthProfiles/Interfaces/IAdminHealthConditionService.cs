using Poo_HMS.Application.HealthProfiles.DTOs;

namespace Poo_HMS.Application.HealthProfiles.Interfaces;

public interface IAdminHealthConditionService
{
    Task<HealthConditionCatalogResultDto> GetCatalogAsync(
        string catalogType,
        CancellationToken cancellationToken = default);

    Task<HealthConditionCatalogResultDto> CreateAsync(
        string catalogType,
        HealthConditionCatalogRequestDto request,
        CancellationToken cancellationToken = default);

    Task<HealthConditionCatalogResultDto> UpdateAsync(
        string catalogType,
        int id,
        HealthConditionCatalogRequestDto request,
        CancellationToken cancellationToken = default);

    Task<HealthConditionCatalogResultDto> DeleteAsync(
        string catalogType,
        int id,
        CancellationToken cancellationToken = default);
}
