using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class HealthProfileRepository : Repository<HealthProfile>, IHealthProfileRepository
{
    public HealthProfileRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByUserIdAsync - Find the unique health profile of a user
    public async Task<HealthProfile?> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet.FirstOrDefaultAsync(h => h.UserID == userId, cancellationToken);
    }

    // function ExistsByUserIdAsync - Check whether a user already has a health profile
    public async Task<bool> ExistsByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet.AnyAsync(h => h.UserID == userId, cancellationToken);
    }

    public async Task<IReadOnlyList<Allergy>> GetAllergiesAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Allergies
            .AsNoTracking()
            .OrderBy(allergy => allergy.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Disease>> GetDiseasesAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Diseases
            .AsNoTracking()
            .OrderBy(disease => disease.DiseaseName)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<int>> GetUserAllergyIdsAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _context.UserAllergies
            .AsNoTracking()
            .Where(item => item.UserID == userId)
            .Select(item => item.AllergyID)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<int>> GetUserDiseaseIdsAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _context.UserDiseases
            .AsNoTracking()
            .Where(item => item.UserID == userId)
            .Select(item => item.DiseaseID)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<UserAllergy>> GetUserAllergiesAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _context.UserAllergies
            .AsNoTracking()
            .Include(item => item.Allergy)
            .Where(item => item.UserID == userId)
            .OrderBy(item => item.Allergy.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<UserDisease>> GetUserDiseasesAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _context.UserDiseases
            .AsNoTracking()
            .Include(item => item.Disease)
            .Where(item => item.UserID == userId)
            .OrderBy(item => item.Disease.DiseaseName)
            .ToListAsync(cancellationToken);
    }

    public async Task ReplaceUserHealthConditionsAsync(
        int userId,
        IReadOnlyCollection<int> allergyIds,
        IReadOnlyCollection<int> diseaseIds,
        CancellationToken cancellationToken = default)
    {
        var existingAllergies = await _context.UserAllergies
            .Where(item => item.UserID == userId)
            .ToListAsync(cancellationToken);
        var existingDiseases = await _context.UserDiseases
            .Where(item => item.UserID == userId)
            .ToListAsync(cancellationToken);

        _context.UserAllergies.RemoveRange(existingAllergies);
        _context.UserDiseases.RemoveRange(existingDiseases);
        await _context.UserAllergies.AddRangeAsync(
            allergyIds.Select(allergyId => new UserAllergy { UserID = userId, AllergyID = allergyId }),
            cancellationToken);
        await _context.UserDiseases.AddRangeAsync(
            diseaseIds.Select(diseaseId => new UserDisease { UserID = userId, DiseaseID = diseaseId }),
            cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }
}
