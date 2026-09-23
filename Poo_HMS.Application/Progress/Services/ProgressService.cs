using Poo_HMS.Application.Progress.DTOs;
using Poo_HMS.Application.Progress.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Progress.Services;

public class ProgressService : IProgressService
{
    private readonly IProgressRepository _progressRepository;
    private readonly IHealthProfileRepository _healthProfileRepository;

    public ProgressService(IProgressRepository progressRepository, IHealthProfileRepository healthProfileRepository)
    {
        _progressRepository = progressRepository;
        _healthProfileRepository = healthProfileRepository;
    }

    public async Task<ProgressResultDto> GetOverviewAsync(int userId, CancellationToken cancellationToken = default)
    {
        var latest = await _progressRepository.GetLatestByUserIdAsync(userId, cancellationToken);
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (latest == null && hp == null) return Fail("No progress or health profile available.");

        var dto = latest != null ? MapToDto(latest) : null;
        var stats = new
        {
            CurrentWeight = latest?.Weight ?? hp?.Weight,
            CurrentBMI = latest?.BMI ?? hp?.BMI,
            TDEE = hp?.TDEE
        };

        return new ProgressResultDto { Success = true, Message = "Overview retrieved.", Data = dto, Stats = stats };
    }

    public async Task<ProgressResultDto> GetGoalProgressAsync(int userId, CancellationToken cancellationToken = default)
    {
        var latest = await _progressRepository.GetLatestByUserIdAsync(userId, cancellationToken);
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);

        // No explicit target stored; return difference if target available in profile (not present by default)
        var stats = new
        {
            CurrentWeight = latest?.Weight ?? hp?.Weight,
            TargetWeight = (decimal?)null,
            Difference = (decimal?)null
        };

        return new ProgressResultDto { Success = true, Message = "Goal progress retrieved.", Data = latest != null ? MapToDto(latest) : null, Stats = stats };
    }

    public async Task<ProgressResultDto> GetWeightHistoryAsync(int userId, DateOnly? from = null, DateOnly? to = null, CancellationToken cancellationToken = default)
    {
        if (from.HasValue && to.HasValue)
        {
            var items = await _progressRepository.GetByUserAndDateRangeAsync(userId, from.Value, to.Value, cancellationToken);
            var list = items.OrderBy(p => p.RecordedDate).Select(MapToDto).ToList();
            return new ProgressResultDto { Success = true, Message = $"Retrieved {list.Count} weight record(s).", Items = list };
        }

        var all = await _progressRepository.GetByUserIdAsync(userId, cancellationToken);
        var allList = all.OrderBy(p => p.RecordedDate).Select(MapToDto).ToList();
        return new ProgressResultDto { Success = true, Message = $"Retrieved {allList.Count} progress record(s).", Items = allList };
    }

    public async Task<ProgressResultDto> RecordWeightAsync(int userId, decimal weight, DateOnly? date = null, CancellationToken cancellationToken = default)
    {
        var recDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);
        var existing = await _progressRepository.GetByUserAndDateAsync(userId, recDate, cancellationToken);
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        decimal? bmi = null;
        if (hp != null && hp.Height > 0)
        {
            var h = hp.Height / 100m;
            bmi = Math.Round(weight / (h * h), 2);
        }

        if (existing != null)
        {
            existing.Weight = weight;
            existing.BMI = bmi;
            _progressRepository.Update(existing);
            await _progressRepository.SaveChangesAsync(cancellationToken);
            return Success("Weight updated.", MapToDto(existing));
        }

        var newRec = new ProgressTracking
        {
            UserID = userId,
            Weight = weight,
            BMI = bmi,
            RecordedDate = recDate
        };

        await _progressRepository.AddAsync(newRec, cancellationToken);
        await _progressRepository.SaveChangesAsync(cancellationToken);
        return Success("Weight recorded.", MapToDto(newRec));
    }

    public async Task<ProgressResultDto> RecordWorkoutAsync(int userId, decimal caloriesBurned, decimal minutes, DateOnly? date = null, CancellationToken cancellationToken = default)
    {
        var recDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);
        var existing = await _progressRepository.GetByUserAndDateAsync(userId, recDate, cancellationToken);
        if (existing != null)
        {
            existing.CaloriesBurned = (existing.CaloriesBurned ?? 0m) + caloriesBurned;
            existing.Notes = (existing.Notes ?? "") + $" Workout:{minutes}min";
            _progressRepository.Update(existing);
            await _progressRepository.SaveChangesAsync(cancellationToken);
            return Success("Workout recorded.", MapToDto(existing));
        }

        var rec = new ProgressTracking
        {
            UserID = userId,
            CaloriesBurned = caloriesBurned,
            RecordedDate = recDate,
            Notes = $"Workout:{minutes}min"
        };

        await _progressRepository.AddAsync(rec, cancellationToken);
        await _progressRepository.SaveChangesAsync(cancellationToken);
        return Success("Workout recorded.", MapToDto(rec));
    }

    public async Task<ProgressResultDto> RecordWaterAsync(int userId, decimal liters, DateOnly? date = null, CancellationToken cancellationToken = default)
    {
        var recDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);
        var existing = await _progressRepository.GetByUserAndDateAsync(userId, recDate, cancellationToken);
        if (existing != null)
        {
            existing.BodyFat = existing.BodyFat; // not changing
            // store water in Notes if no dedicated field; ProgressTracking has no Water field
            existing.Notes = (existing.Notes ?? "") + $" Water:{liters}L";
            _progressRepository.Update(existing);
            await _progressRepository.SaveChangesAsync(cancellationToken);
            return Success("Water recorded.", MapToDto(existing));
        }

        var rec = new ProgressTracking
        {
            UserID = userId,
            RecordedDate = recDate,
            Notes = $"Water:{liters}L"
        };

        await _progressRepository.AddAsync(rec, cancellationToken);
        await _progressRepository.SaveChangesAsync(cancellationToken);
        return Success("Water recorded.", MapToDto(rec));
    }

    public async Task<ProgressResultDto> GetProgressStatsAsync(int userId, DateOnly from, DateOnly to, CancellationToken cancellationToken = default)
    {
        var items = await _progressRepository.GetByUserAndDateRangeAsync(userId, from, to, cancellationToken);
        if (items == null || items.Count == 0) return Fail("No progress data in range.");

        var ordered = items.OrderBy(p => p.RecordedDate).ToList();
        var first = ordered.First();
        var last = ordered.Last();
        var weightChange = last.Weight - first.Weight;
        var bmiChange = (last.BMI ?? 0m) - (first.BMI ?? 0m);
        var totalCaloriesBurned = ordered.Sum(p => p.CaloriesBurned ?? 0m);
        var totalWorkouts = ordered.Count(p => (p.CaloriesBurned ?? 0m) > 0m);

        var stats = new { WeightChange = Math.Round(weightChange, 2), BMIChange = Math.Round(bmiChange, 2), TotalCaloriesBurned = Math.Round(totalCaloriesBurned, 1), TotalWorkouts = totalWorkouts };

        return new ProgressResultDto { Success = true, Message = "Progress stats retrieved.", Stats = stats };
    }

    public async Task<ProgressResultDto> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var items = await _progressRepository.GetAllAsync(cancellationToken);
        var list = items.OrderByDescending(p => p.RecordedDate).Select(MapToDto).ToList();
        return new ProgressResultDto { Success = true, Message = $"Retrieved {list.Count} record(s).", Items = list };
    }

    public async Task<ProgressResultDto> GetByUserAsync(int userId, CancellationToken cancellationToken = default)
    {
        var items = await _progressRepository.GetByUserIdAsync(userId, cancellationToken);
        var list = items.OrderByDescending(p => p.RecordedDate).Select(MapToDto).ToList();
        return new ProgressResultDto { Success = true, Message = $"Retrieved {list.Count} record(s) for user.", Items = list };
    }

    private static ProgressDto MapToDto(ProgressTracking p)
    {
        return new ProgressDto
        {
            ProgressID = p.ProgressID,
            UserID = p.UserID,
            RecordedDate = p.RecordedDate,
            Weight = p.Weight,
            BMI = p.BMI,
            BodyFat = p.BodyFat,
            Steps = p.Steps,
            CaloriesBurned = p.CaloriesBurned,
            Notes = p.Notes
        };
    }

    private static ProgressResultDto Fail(string message) => new() { Success = false, Message = message };

    private static ProgressResultDto Success(string message, ProgressDto? data = null) => new() { Success = true, Message = message, Data = data };
}
