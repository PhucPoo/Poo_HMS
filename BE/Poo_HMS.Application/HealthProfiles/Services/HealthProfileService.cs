using Poo_HMS.Application.HealthProfiles.DTOs;
using Poo_HMS.Application.HealthProfiles.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.HealthProfiles.Services;

public class HealthProfileService : IHealthProfileService
{
    private readonly IHealthProfileRepository _healthProfileRepository;
    private readonly IUserRepository _userRepository;

    public HealthProfileService(IHealthProfileRepository healthProfileRepository, IUserRepository userRepository)
    {
        _healthProfileRepository = healthProfileRepository;
        _userRepository = userRepository;
    }

    public async Task<HealthProfileResultDto> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (hp is null)
            return Fail("Health profile not found.");

        return Success("Retrieved health profile.", MapToDto(hp));
    }

    public async Task<HealthConditionsResultDto> GetHealthConditionsAsync(
        int userId,
        CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
            return ConditionsFail("User not found.");

        var selectedAllergies = await _healthProfileRepository.GetUserAllergiesAsync(userId, cancellationToken);
        var selectedDiseases = await _healthProfileRepository.GetUserDiseasesAsync(userId, cancellationToken);

        return ConditionsSuccess("Retrieved health condition options.", new HealthConditionsDto
        {
            SelectedAllergies = selectedAllergies.Select(item => new HealthConditionOptionDto
            {
                Id = item.AllergyID,
                Name = item.Allergy.Name
            }).ToList(),
            SelectedDiseases = selectedDiseases.Select(item => new HealthConditionOptionDto
            {
                Id = item.DiseaseID,
                Name = item.Disease.DiseaseName
            }).ToList(),
            SelectedAllergyIds = selectedAllergies.Select(item => item.AllergyID).ToList(),
            SelectedDiseaseIds = selectedDiseases.Select(item => item.DiseaseID).ToList()
        });
    }

    public async Task<IReadOnlyList<HealthConditionOptionDto>> GetAllergyOptionsAsync(
        CancellationToken cancellationToken = default)
    {
        var allergies = await _healthProfileRepository.GetAllergiesAsync(cancellationToken);
        return allergies.Select(allergy => new HealthConditionOptionDto
        {
            Id = allergy.AllergyID,
            Name = allergy.Name
        }).ToList();
    }

    public async Task<IReadOnlyList<HealthConditionOptionDto>> GetDiseaseOptionsAsync(
        CancellationToken cancellationToken = default)
    {
        var diseases = await _healthProfileRepository.GetDiseasesAsync(cancellationToken);
        return diseases.Select(disease => new HealthConditionOptionDto
        {
            Id = disease.DiseaseID,
            Name = disease.DiseaseName
        }).ToList();
    }

    public async Task<HealthConditionsResultDto> UpdateHealthConditionsAsync(
        int userId,
        UpdateHealthConditionsRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
            return ConditionsFail("User not found.");

        var allergyIds = (request.AllergyIds ?? []).Distinct().ToArray();
        var diseaseIds = (request.DiseaseIds ?? []).Distinct().ToArray();
        var allergies = await _healthProfileRepository.GetAllergiesAsync(cancellationToken);
        var diseases = await _healthProfileRepository.GetDiseasesAsync(cancellationToken);

        if (allergyIds.Except(allergies.Select(allergy => allergy.AllergyID)).Any() ||
            diseaseIds.Except(diseases.Select(disease => disease.DiseaseID)).Any())
            return ConditionsFail("Danh sách dị ứng hoặc bệnh lý không hợp lệ. Vui lòng tải lại trang.");

        var healthProfile = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (healthProfile is not null)
        {
            healthProfile.AvoidedIngredients = JoinProfileValues(
                allergies.Where(allergy => allergyIds.Contains(allergy.AllergyID)).Select(allergy => allergy.Name));
            healthProfile.DietaryConditions = JoinProfileValues(
                diseases.Where(disease => diseaseIds.Contains(disease.DiseaseID)).Select(disease => disease.DiseaseName));
            _healthProfileRepository.Update(healthProfile);
        }

        await _healthProfileRepository.ReplaceUserHealthConditionsAsync(
            userId,
            allergyIds,
            diseaseIds,
            cancellationToken);

        return await GetHealthConditionsAsync(userId, cancellationToken);
    }

    public async Task<HealthProfileResultDto> CreateAsync(int userId, CreateHealthProfileRequestDto request, CancellationToken cancellationToken = default)
    {
        if (ProfileValuesExceedMaxLength(request.DietaryConditions) ||
            ProfileValuesExceedMaxLength(request.AvoidedIngredients) ||
            ProfileValuesExceedMaxLength(request.FoodPreferences) ||
            request.DietType?.Length > 50)
            return Fail("Danh sách chế độ ăn hoặc thành phần cần tránh vượt quá giới hạn cho phép.");

        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null) return Fail("User not found.");

        var exists = await _healthProfileRepository.ExistsByUserIdAsync(userId, cancellationToken);
        if (exists) return Fail("Health profile already exists for this user.");

        var hp = new HealthProfile
        {
            UserID = userId,
            Age = request.Age,
            Gender = request.Gender,
            Height = request.Height,
            Weight = request.Weight,
            ActivityLevel = request.ActivityLevel,
            DietaryConditions = JoinProfileValues(request.DietaryConditions),
            AvoidedIngredients = JoinProfileValues(request.AvoidedIngredients),
            DietType = string.IsNullOrWhiteSpace(request.DietType) ? null : request.DietType.Trim(),
            FoodPreferences = JoinProfileValues(request.FoodPreferences)
        };

        await _healthProfileRepository.AddAsync(hp, cancellationToken);
        await _healthProfileRepository.SaveChangesAsync(cancellationToken);

        await CalculateAndSaveAsync(hp, cancellationToken);

        return Success("Health profile created.", MapToDto(hp));
    }

    public async Task<HealthProfileResultDto> UpdateAsync(int userId, UpdateHealthProfileRequestDto request, CancellationToken cancellationToken = default)
    {
        if (ProfileValuesExceedMaxLength(request.DietaryConditions) ||
            ProfileValuesExceedMaxLength(request.AvoidedIngredients) ||
            ProfileValuesExceedMaxLength(request.FoodPreferences) ||
            request.DietType?.Length > 50)
            return Fail("Danh sách chế độ ăn hoặc thành phần cần tránh vượt quá giới hạn cho phép.");

        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (hp is null) return Fail("Health profile not found.");

        if (request.Age.HasValue) hp.Age = request.Age.Value;
        if (!string.IsNullOrWhiteSpace(request.Gender)) hp.Gender = request.Gender!;
        if (request.Height.HasValue) hp.Height = request.Height.Value;
        if (request.Weight.HasValue) hp.Weight = request.Weight.Value;
        if (!string.IsNullOrWhiteSpace(request.ActivityLevel)) hp.ActivityLevel = request.ActivityLevel!;
        if (request.DietaryConditions is not null)
            hp.DietaryConditions = JoinProfileValues(request.DietaryConditions);
        if (request.AvoidedIngredients is not null)
            hp.AvoidedIngredients = JoinProfileValues(request.AvoidedIngredients);
        if (request.DietType is not null)
            hp.DietType = string.IsNullOrWhiteSpace(request.DietType) ? null : request.DietType.Trim();
        if (request.FoodPreferences is not null)
            hp.FoodPreferences = JoinProfileValues(request.FoodPreferences);

        _healthProfileRepository.Update(hp);
        await _healthProfileRepository.SaveChangesAsync(cancellationToken);

        await CalculateAndSaveAsync(hp, cancellationToken);

        return Success("Health profile updated.", MapToDto(hp));
    }

    public async Task<HealthProfileResultDto> UpdateAgeAsync(int userId, int age, CancellationToken cancellationToken = default)
    {
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (hp is null) return Fail("Health profile not found.");
        hp.Age = age;
        _healthProfileRepository.Update(hp);
        await _healthProfileRepository.SaveChangesAsync(cancellationToken);
        await CalculateAndSaveAsync(hp, cancellationToken);
        return Success("Age updated.", MapToDto(hp));
    }

    public async Task<HealthProfileResultDto> UpdateGenderAsync(int userId, string gender, CancellationToken cancellationToken = default)
    {
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (hp is null) return Fail("Health profile not found.");
        hp.Gender = gender;
        _healthProfileRepository.Update(hp);
        await _healthProfileRepository.SaveChangesAsync(cancellationToken);
        await CalculateAndSaveAsync(hp, cancellationToken);
        return Success("Gender updated.", MapToDto(hp));
    }

    public async Task<HealthProfileResultDto> UpdateHeightAsync(int userId, decimal height, CancellationToken cancellationToken = default)
    {
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (hp is null) return Fail("Health profile not found.");
        hp.Height = height;
        _healthProfileRepository.Update(hp);
        await _healthProfileRepository.SaveChangesAsync(cancellationToken);
        await CalculateAndSaveAsync(hp, cancellationToken);
        return Success("Height updated.", MapToDto(hp));
    }

    public async Task<HealthProfileResultDto> UpdateWeightAsync(int userId, decimal weight, CancellationToken cancellationToken = default)
    {
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (hp is null) return Fail("Health profile not found.");
        hp.Weight = weight;
        _healthProfileRepository.Update(hp);
        await _healthProfileRepository.SaveChangesAsync(cancellationToken);
        await CalculateAndSaveAsync(hp, cancellationToken);
        return Success("Weight updated.", MapToDto(hp));
    }

    public async Task<HealthProfileResultDto> UpdateActivityLevelAsync(int userId, string activityLevel, CancellationToken cancellationToken = default)
    {
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (hp is null) return Fail("Health profile not found.");
        hp.ActivityLevel = activityLevel;
        _healthProfileRepository.Update(hp);
        await _healthProfileRepository.SaveChangesAsync(cancellationToken);
        await CalculateAndSaveAsync(hp, cancellationToken);
        return Success("Activity level updated.", MapToDto(hp));
    }

    public async Task<HealthProfileResultDto> CalculateBmiAsync(int userId, CancellationToken cancellationToken = default)
    {
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (hp is null) return Fail("Health profile not found.");
        hp.BMI = CalculateBmi(hp.Weight, hp.Height);
        _healthProfileRepository.Update(hp);
        await _healthProfileRepository.SaveChangesAsync(cancellationToken);
        return Success("BMI calculated.", MapToDto(hp));
    }

    public async Task<HealthProfileResultDto> GetOverviewAsync(int userId, CancellationToken cancellationToken = default)
    {
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (hp is null) return Fail("Health profile not found.");

        await CalculateAndSaveAsync(hp, cancellationToken);

        var dto = MapToDto(hp);
        var (protein, carbs, fats) = CalculateMacros(hp.TDEE ?? 0m, hp.Weight);

        return new HealthProfileResultDto
        {
            Success = true,
            Message = "Overview retrieved.",
            Data = dto,
            CalculatedProteinGrams = protein,
            CalculatedCarbGrams = carbs,
            CalculatedFatGrams = fats
        };
    }

    public async Task<HealthProfileResultDto> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var items = await _healthProfileRepository.GetAllAsync(cancellationToken);
        var list = items.Select(MapToDto).ToList();
        return new HealthProfileResultDto
        {
            Success = true,
            Message = $"Retrieved {list.Count} health profile(s).",
            Items = list
        };
    }

    public async Task<HealthProfileResultDto> SearchAsync(string keyword, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(keyword)) return await GetAllAsync(cancellationToken);
        var items = await _healthProfileRepository.FindAsync(h => h.Gender.Contains(keyword) || h.ActivityLevel.Contains(keyword), cancellationToken);
        var list = items.Select(MapToDto).ToList();
        return new HealthProfileResultDto
        {
            Success = true,
            Message = $"Found {list.Count} result(s).",
            Items = list
        };
    }

    private HealthProfileDto MapToDto(HealthProfile hp)
    {
        return new HealthProfileDto
        {
            HealthProfileID = hp.HealthProfileID,
            UserID = hp.UserID,
            Age = hp.Age,
            Gender = hp.Gender,
            Height = hp.Height,
            Weight = hp.Weight,
            BMI = hp.BMI,
            BMR = hp.BMR,
            TDEE = hp.TDEE,
            ActivityLevel = hp.ActivityLevel,
            DietaryConditions = SplitProfileValues(hp.DietaryConditions),
            AvoidedIngredients = SplitProfileValues(hp.AvoidedIngredients),
            DietType = hp.DietType,
            FoodPreferences = SplitProfileValues(hp.FoodPreferences)
        };
    }

    private static string? JoinProfileValues(IEnumerable<string>? values)
    {
        var normalized = values?
            .Select(value => value.Trim())
            .Where(value => value.Length > 0)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList() ?? [];
        return normalized.Count == 0 ? null : string.Join('\n', normalized);
    }

    private static bool ProfileValuesExceedMaxLength(IEnumerable<string>? values)
        => JoinProfileValues(values)?.Length > 2000;

    private static List<string> SplitProfileValues(string? value)
    {
        return string.IsNullOrWhiteSpace(value)
            ? []
            : value.Split(new[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList();
    }

    private static HealthProfileResultDto Fail(string message)
    {
        return new HealthProfileResultDto { Success = false, Message = message };
    }

    private static HealthProfileResultDto Success(string message, HealthProfileDto? data = null)
    {
        return new HealthProfileResultDto { Success = true, Message = message, Data = data };
    }

    private static HealthConditionsResultDto ConditionsFail(string message)
    {
        return new HealthConditionsResultDto { Success = false, Message = message };
    }

    private static HealthConditionsResultDto ConditionsSuccess(string message, HealthConditionsDto? data = null)
    {
        return new HealthConditionsResultDto { Success = true, Message = message, Data = data };
    }

    private static decimal CalculateBmi(decimal weightKg, decimal heightCm)
    {
        if (heightCm <= 0) return 0m;
        var h = heightCm / 100m;
        if (h <= 0) return 0m;
        return Math.Round(weightKg / (h * h), 2);
    }

    private static decimal CalculateBmr(decimal weightKg, decimal heightCm, int age, string gender)
    {
        // Mifflin-St Jeor equation
        var baseValue = 10m * weightKg + 6.25m * heightCm - 5m * age;
        if (gender.Equals("male", StringComparison.OrdinalIgnoreCase) || gender.Equals("m", StringComparison.OrdinalIgnoreCase))
            return Math.Round(baseValue + 5m, 2);
        return Math.Round(baseValue - 161m, 2);
    }

    private static decimal ActivityMultiplier(string activityLevel)
    {
        return activityLevel?.ToLower() switch
        {
            "sedentary" => 1.2m,
            "light" or "lightly active" => 1.375m,
            "moderate" or "moderately active" => 1.55m,
            "active" or "very active" => 1.725m,
            "extra" or "extra active" => 1.9m,
            _ => 1.2m
        };
    }

    private static (decimal protein, decimal carbs, decimal fats) CalculateMacros(decimal tdee, decimal weightKg)
    {
        if (tdee <= 0 || weightKg <= 0) return (0m, 0m, 0m);

        var protein = Math.Round(1.6m * weightKg, 1); // g
        var fatCalories = Math.Round(tdee * 0.25m, 0);
        var fatGrams = Math.Round(fatCalories / 9m, 1);
        var remainingCalories = tdee - (protein * 4m) - (fatGrams * 9m);
        var carbGrams = remainingCalories > 0 ? Math.Round(remainingCalories / 4m, 1) : 0m;
        return (protein, carbGrams, fatGrams);
    }

    private async Task CalculateAndSaveAsync(HealthProfile hp, CancellationToken cancellationToken)
    {
        hp.BMI = CalculateBmi(hp.Weight, hp.Height);
        hp.BMR = CalculateBmr(hp.Weight, hp.Height, hp.Age, hp.Gender);
        var multiplier = ActivityMultiplier(hp.ActivityLevel);
        hp.TDEE = Math.Round((hp.BMR ?? 0m) * multiplier, 2);
        _healthProfileRepository.Update(hp);
        await _healthProfileRepository.SaveChangesAsync(cancellationToken);
    }
}
