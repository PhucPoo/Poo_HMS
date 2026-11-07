using Poo_HMS.Application.HealthProfiles.DTOs;
using Poo_HMS.Application.HealthProfiles.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.HealthProfiles.Services;

public class AdminHealthConditionService : IAdminHealthConditionService
{
    private readonly IRepository<Allergy> _allergyRepository;
    private readonly IRepository<Disease> _diseaseRepository;
    private readonly IRepository<UserAllergy> _userAllergyRepository;
    private readonly IRepository<UserDisease> _userDiseaseRepository;

    public AdminHealthConditionService(
        IRepository<Allergy> allergyRepository,
        IRepository<Disease> diseaseRepository,
        IRepository<UserAllergy> userAllergyRepository,
        IRepository<UserDisease> userDiseaseRepository)
    {
        _allergyRepository = allergyRepository;
        _diseaseRepository = diseaseRepository;
        _userAllergyRepository = userAllergyRepository;
        _userDiseaseRepository = userDiseaseRepository;
    }

    public async Task<HealthConditionCatalogResultDto> GetCatalogAsync(
        string catalogType,
        CancellationToken cancellationToken = default)
    {
        if (IsAllergyCatalog(catalogType))
        {
            var allergies = await _allergyRepository.GetAllAsync(cancellationToken);
            return CatalogSuccess(
                "Đã tải danh mục dị ứng.",
                allergies
                    .OrderBy(item => item.Name)
                    .Select(item => new HealthConditionCatalogItemDto
                    {
                        Id = item.AllergyID,
                        Name = item.Name,
                        Description = item.Description
                    })
                    .ToList());
        }

        if (IsDiseaseCatalog(catalogType))
        {
            var diseases = await _diseaseRepository.GetAllAsync(cancellationToken);
            return CatalogSuccess(
                "Đã tải danh mục bệnh lý.",
                diseases
                    .OrderBy(item => item.DiseaseName)
                    .Select(item => new HealthConditionCatalogItemDto
                    {
                        Id = item.DiseaseID,
                        Name = item.DiseaseName,
                        Description = item.Description
                    })
                    .ToList());
        }

        return Fail("Loại danh mục không hợp lệ.");
    }

    public async Task<HealthConditionCatalogResultDto> CreateAsync(
        string catalogType,
        HealthConditionCatalogRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var validationMessage = ValidateRequest(request);
        if (validationMessage is not null)
            return Fail(validationMessage);

        var name = request.Name.Trim();
        if (IsAllergyCatalog(catalogType))
        {
            var allergies = await _allergyRepository.GetAllAsync(cancellationToken);
            if (allergies.Any(item => string.Equals(item.Name, name, StringComparison.OrdinalIgnoreCase)))
                return Fail("Tên dị ứng này đã tồn tại.");

            var allergy = new Allergy
            {
                Name = name,
                Description = NormalizeDescription(request.Description)
            };
            await _allergyRepository.AddAsync(allergy, cancellationToken);
            await _allergyRepository.SaveChangesAsync(cancellationToken);
            return ItemSuccess("Đã thêm dị ứng.", new HealthConditionCatalogItemDto
            {
                Id = allergy.AllergyID,
                Name = allergy.Name,
                Description = allergy.Description
            });
        }

        if (IsDiseaseCatalog(catalogType))
        {
            var diseases = await _diseaseRepository.GetAllAsync(cancellationToken);
            if (diseases.Any(item => string.Equals(item.DiseaseName, name, StringComparison.OrdinalIgnoreCase)))
                return Fail("Tên bệnh lý này đã tồn tại.");

            var disease = new Disease
            {
                DiseaseName = name,
                Description = NormalizeDescription(request.Description)
            };
            await _diseaseRepository.AddAsync(disease, cancellationToken);
            await _diseaseRepository.SaveChangesAsync(cancellationToken);
            return ItemSuccess("Đã thêm bệnh lý.", new HealthConditionCatalogItemDto
            {
                Id = disease.DiseaseID,
                Name = disease.DiseaseName,
                Description = disease.Description
            });
        }

        return Fail("Loại danh mục không hợp lệ.");
    }

    public async Task<HealthConditionCatalogResultDto> UpdateAsync(
        string catalogType,
        int id,
        HealthConditionCatalogRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var validationMessage = ValidateRequest(request);
        if (validationMessage is not null)
            return Fail(validationMessage);

        var name = request.Name.Trim();
        if (IsAllergyCatalog(catalogType))
        {
            var allergy = await _allergyRepository.GetByIdAsync(id, cancellationToken);
            if (allergy is null)
                return Fail("Không tìm thấy dị ứng cần cập nhật.");

            var allergies = await _allergyRepository.GetAllAsync(cancellationToken);
            if (allergies.Any(item =>
                    item.AllergyID != id &&
                    string.Equals(item.Name, name, StringComparison.OrdinalIgnoreCase)))
                return Fail("Tên dị ứng này đã tồn tại.");

            allergy.Name = name;
            allergy.Description = NormalizeDescription(request.Description);
            _allergyRepository.Update(allergy);
            await _allergyRepository.SaveChangesAsync(cancellationToken);
            return ItemSuccess("Đã cập nhật dị ứng.", new HealthConditionCatalogItemDto
            {
                Id = allergy.AllergyID,
                Name = allergy.Name,
                Description = allergy.Description
            });
        }

        if (IsDiseaseCatalog(catalogType))
        {
            var disease = await _diseaseRepository.GetByIdAsync(id, cancellationToken);
            if (disease is null)
                return Fail("Không tìm thấy bệnh lý cần cập nhật.");

            var diseases = await _diseaseRepository.GetAllAsync(cancellationToken);
            if (diseases.Any(item =>
                    item.DiseaseID != id &&
                    string.Equals(item.DiseaseName, name, StringComparison.OrdinalIgnoreCase)))
                return Fail("Tên bệnh lý này đã tồn tại.");

            disease.DiseaseName = name;
            disease.Description = NormalizeDescription(request.Description);
            _diseaseRepository.Update(disease);
            await _diseaseRepository.SaveChangesAsync(cancellationToken);
            return ItemSuccess("Đã cập nhật bệnh lý.", new HealthConditionCatalogItemDto
            {
                Id = disease.DiseaseID,
                Name = disease.DiseaseName,
                Description = disease.Description
            });
        }

        return Fail("Loại danh mục không hợp lệ.");
    }

    public async Task<HealthConditionCatalogResultDto> DeleteAsync(
        string catalogType,
        int id,
        CancellationToken cancellationToken = default)
    {
        if (IsAllergyCatalog(catalogType))
        {
            var allergy = await _allergyRepository.GetByIdAsync(id, cancellationToken);
            if (allergy is null)
                return Fail("Không tìm thấy dị ứng cần xóa.");
            if (await _userAllergyRepository.AnyAsync(
                    item => item.AllergyID == id,
                    cancellationToken))
                return Fail("Không thể xóa dị ứng đã được người dùng khai báo.");

            _allergyRepository.Remove(allergy);
            await _allergyRepository.SaveChangesAsync(cancellationToken);
            return Success("Đã xóa dị ứng.");
        }

        if (IsDiseaseCatalog(catalogType))
        {
            var disease = await _diseaseRepository.GetByIdAsync(id, cancellationToken);
            if (disease is null)
                return Fail("Không tìm thấy bệnh lý cần xóa.");
            if (await _userDiseaseRepository.AnyAsync(
                    item => item.DiseaseID == id,
                    cancellationToken))
                return Fail("Không thể xóa bệnh lý đã được người dùng khai báo.");

            _diseaseRepository.Remove(disease);
            await _diseaseRepository.SaveChangesAsync(cancellationToken);
            return Success("Đã xóa bệnh lý.");
        }

        return Fail("Loại danh mục không hợp lệ.");
    }

    private static string? ValidateRequest(HealthConditionCatalogRequestDto request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            return "Vui lòng nhập tên danh mục.";
        if (request.Name.Trim().Length > 100)
            return "Tên danh mục không được vượt quá 100 ký tự.";
        if (request.Description?.Trim().Length > 500)
            return "Mô tả không được vượt quá 500 ký tự.";
        return null;
    }

    private static bool IsAllergyCatalog(string catalogType) =>
        string.Equals(catalogType, "allergies", StringComparison.OrdinalIgnoreCase);

    private static bool IsDiseaseCatalog(string catalogType) =>
        string.Equals(catalogType, "diseases", StringComparison.OrdinalIgnoreCase);

    private static string? NormalizeDescription(string? description) =>
        string.IsNullOrWhiteSpace(description) ? null : description.Trim();

    private static HealthConditionCatalogResultDto CatalogSuccess(
        string message,
        IReadOnlyList<HealthConditionCatalogItemDto> items) =>
        new() { Success = true, Message = message, Items = items };

    private static HealthConditionCatalogResultDto ItemSuccess(
        string message,
        HealthConditionCatalogItemDto item) =>
        new() { Success = true, Message = message, Item = item };

    private static HealthConditionCatalogResultDto Success(string message) =>
        new() { Success = true, Message = message };

    private static HealthConditionCatalogResultDto Fail(string message) =>
        new() { Success = false, Message = message };
}
