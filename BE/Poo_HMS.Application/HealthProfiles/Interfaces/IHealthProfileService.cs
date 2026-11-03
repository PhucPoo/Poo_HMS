using Poo_HMS.Application.HealthProfiles.DTOs;

namespace Poo_HMS.Application.HealthProfiles.Interfaces;

public interface IHealthProfileService
{
    Task<HealthProfileResultDto> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<HealthProfileResultDto> CreateAsync(int userId, CreateHealthProfileRequestDto request, CancellationToken cancellationToken = default);

    Task<HealthProfileResultDto> UpdateAsync(int userId, UpdateHealthProfileRequestDto request, CancellationToken cancellationToken = default);

    Task<HealthProfileResultDto> UpdateAgeAsync(int userId, int age, CancellationToken cancellationToken = default);

    Task<HealthProfileResultDto> UpdateGenderAsync(int userId, string gender, CancellationToken cancellationToken = default);

    Task<HealthProfileResultDto> UpdateHeightAsync(int userId, decimal height, CancellationToken cancellationToken = default);

    Task<HealthProfileResultDto> UpdateWeightAsync(int userId, decimal weight, CancellationToken cancellationToken = default);

    Task<HealthProfileResultDto> UpdateActivityLevelAsync(int userId, string activityLevel, CancellationToken cancellationToken = default);

    Task<HealthProfileResultDto> CalculateBmiAsync(int userId, CancellationToken cancellationToken = default);

    Task<HealthProfileResultDto> GetOverviewAsync(int userId, CancellationToken cancellationToken = default);

    Task<HealthProfileResultDto> GetAllAsync(CancellationToken cancellationToken = default);

    Task<HealthProfileResultDto> SearchAsync(string keyword, CancellationToken cancellationToken = default);

    Task<HealthConditionsResultDto> GetHealthConditionsAsync(
        int userId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<HealthConditionOptionDto>> GetAllergyOptionsAsync(
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<HealthConditionOptionDto>> GetDiseaseOptionsAsync(
        CancellationToken cancellationToken = default);

    Task<HealthConditionsResultDto> UpdateHealthConditionsAsync(
        int userId,
        UpdateHealthConditionsRequestDto request,
        CancellationToken cancellationToken = default);
}
