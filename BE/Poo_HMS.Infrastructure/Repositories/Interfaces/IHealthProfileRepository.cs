using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IHealthProfileRepository : IRepository<HealthProfile>
{
    Task<HealthProfile?> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<bool> ExistsByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Allergy>> GetAllergiesAsync(CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Disease>> GetDiseasesAsync(CancellationToken cancellationToken = default);

    Task<IReadOnlyList<int>> GetUserAllergyIdsAsync(int userId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<int>> GetUserDiseaseIdsAsync(int userId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<UserAllergy>> GetUserAllergiesAsync(int userId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<UserDisease>> GetUserDiseasesAsync(int userId, CancellationToken cancellationToken = default);

    Task ReplaceUserHealthConditionsAsync(
        int userId,
        IReadOnlyCollection<int> allergyIds,
        IReadOnlyCollection<int> diseaseIds,
        CancellationToken cancellationToken = default);
}
