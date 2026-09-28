using Poo_HMS.Application.HealthRecords.DTOs;
using Poo_HMS.Application.HealthRecords.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.HealthRecords.Services;

public class HealthRecordService : IHealthRecordService
{
    private readonly IHealthRecordRepository _recordRepository;
    private readonly IUserRepository _userRepository;

    public HealthRecordService(IHealthRecordRepository recordRepository, IUserRepository userRepository)
    {
        _recordRepository = recordRepository;
        _userRepository = userRepository;
    }

    public async Task<HealthRecordResultDto> GetHistoryAsync(int userId, CancellationToken cancellationToken = default)
    {
        var items = await _recordRepository.GetByUserIdAsync(userId, cancellationToken);
        var dtos = items.OrderByDescending(i => i.RecordDate).Select(MapToDto).ToList();
        return SuccessList($"Retrieved {dtos.Count} record(s).", dtos);
    }

    public async Task<HealthRecordResultDto> GetDetailAsync(int recordId, CancellationToken cancellationToken = default)
    {
        var r = await _recordRepository.GetByIdAsync(recordId, cancellationToken);
        if (r is null) return Fail("Record not found.");
        return Success("Record retrieved.", MapToDto(r));
    }

    public async Task<HealthRecordResultDto> CreateAsync(int userId, CreateHealthRecordRequestDto request, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null) return Fail("User not found.");

        var rec = new HealthRecord
        {
            UserID = userId,
            RecordDate = request.RecordDate ?? DateTime.UtcNow,
            Weight = request.Weight,
            Height = request.Height,
            BMI = request.BMI,
            SystolicBP = request.SystolicBP,
            DiastolicBP = request.DiastolicBP,
            Notes = request.Notes
        };

        await _recordRepository.AddAsync(rec, cancellationToken);
        await _recordRepository.SaveChangesAsync(cancellationToken);

        return Success("Record created.", MapToDto(rec));
    }

    public async Task<HealthRecordResultDto> UpdateAsync(int recordId, UpdateHealthRecordRequestDto request, CancellationToken cancellationToken = default)
    {
        var rec = await _recordRepository.GetByIdAsync(recordId, cancellationToken);
        if (rec is null) return Fail("Record not found.");

        if (request.RecordDate.HasValue) rec.RecordDate = request.RecordDate.Value;
        if (request.Weight.HasValue) rec.Weight = request.Weight.Value;
        if (request.Height.HasValue) rec.Height = request.Height.Value;
        if (request.BMI.HasValue) rec.BMI = request.BMI.Value;
        if (request.SystolicBP.HasValue) rec.SystolicBP = request.SystolicBP.Value;
        if (request.DiastolicBP.HasValue) rec.DiastolicBP = request.DiastolicBP.Value;
        if (request.Notes != null) rec.Notes = request.Notes;

        _recordRepository.Update(rec);
        await _recordRepository.SaveChangesAsync(cancellationToken);

        return Success("Record updated.", MapToDto(rec));
    }

    public async Task<HealthRecordResultDto> DeleteAsync(int recordId, CancellationToken cancellationToken = default)
    {
        var rec = await _recordRepository.GetByIdAsync(recordId, cancellationToken);
        if (rec is null) return Fail("Record not found.");
        _recordRepository.Remove(rec);
        await _recordRepository.SaveChangesAsync(cancellationToken);
        return Success("Record deleted.");
    }

    public async Task<HealthRecordResultDto> RecordWeightAsync(int userId, decimal weight, DateTime? date = null, CancellationToken cancellationToken = default)
    {
        var dto = new CreateHealthRecordRequestDto { Weight = weight, RecordDate = date };
        return await CreateAsync(userId, dto, cancellationToken);
    }

    public async Task<HealthRecordResultDto> RecordHeightAsync(int userId, decimal height, DateTime? date = null, CancellationToken cancellationToken = default)
    {
        var dto = new CreateHealthRecordRequestDto { Height = height, RecordDate = date };
        return await CreateAsync(userId, dto, cancellationToken);
    }

    public async Task<HealthRecordResultDto> RecordBmiAsync(int userId, decimal bmi, DateTime? date = null, CancellationToken cancellationToken = default)
    {
        var dto = new CreateHealthRecordRequestDto { BMI = bmi, RecordDate = date };
        return await CreateAsync(userId, dto, cancellationToken);
    }

    public async Task<HealthRecordResultDto> RecordMetricsAsync(int userId, CreateHealthRecordRequestDto request, CancellationToken cancellationToken = default)
    {
        return await CreateAsync(userId, request, cancellationToken);
    }

    public async Task<HealthRecordResultDto> GetWeightHistoryAsync(int userId, CancellationToken cancellationToken = default)
    {
        var items = await _recordRepository.GetByUserIdAsync(userId, cancellationToken);
        var list = items.Where(i => i.Weight.HasValue).OrderBy(i => i.RecordDate).Select(MapToDto).ToList();
        return SuccessList($"Retrieved {list.Count} weight record(s).", list);
    }

    public async Task<HealthRecordResultDto> GetStatsAsync(int userId, DateTime from, DateTime to, CancellationToken cancellationToken = default)
    {
        var items = await _recordRepository.GetByUserIdBetweenAsync(userId, from, to, cancellationToken);
        if (!items.Any()) return Fail("No records in given range.");

        var weights = items.Where(i => i.Weight.HasValue).Select(i => i.Weight!.Value).ToList();
        var heights = items.Where(i => i.Height.HasValue).Select(i => i.Height!.Value).ToList();
        var avgWeight = weights.Any() ? weights.Average() : 0m;
        var avgHeight = heights.Any() ? heights.Average() : 0m;

        var stats = new { AverageWeight = Math.Round(avgWeight, 2), AverageHeight = Math.Round(avgHeight, 2), Count = items.Count };
        return new HealthRecordResultDto { Success = true, Message = "Stats retrieved.", Stats = stats };
    }

    public async Task<HealthRecordResultDto> GetProgressAsync(int userId, DateTime from, DateTime to, CancellationToken cancellationToken = default)
    {
        var items = await _recordRepository.GetByUserIdBetweenAsync(userId, from, to, cancellationToken);
        var list = items.OrderBy(i => i.RecordDate).Select(MapToDto).ToList();
        return SuccessList($"Retrieved progress with {list.Count} point(s).", list);
    }

    public async Task<HealthRecordResultDto> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var items = await _recordRepository.GetAllAsync(cancellationToken);
        var list = items.OrderByDescending(i => i.RecordDate).Select(MapToDto).ToList();
        return SuccessList($"Retrieved {list.Count} record(s).", list);
    }

    public async Task<HealthRecordResultDto> GetByUserAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await GetHistoryAsync(userId, cancellationToken);
    }

    public async Task<HealthRecordResultDto> SearchAsync(string keyword, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(keyword)) return await GetAllAsync(cancellationToken);
        var items = await _recordRepository.FindAsync(r => (r.Notes != null && r.Notes.Contains(keyword)), cancellationToken);
        var list = items.OrderByDescending(i => i.RecordDate).Select(MapToDto).ToList();
        return SuccessList($"Found {list.Count} result(s).", list);
    }

    public async Task<HealthRecordResultDto> FilterByTimeAsync(DateTime from, DateTime to, CancellationToken cancellationToken = default)
    {
        var items = await _recordRepository.FindAsync(r => r.RecordDate >= from && r.RecordDate <= to, cancellationToken);
        var list = items.OrderByDescending(i => i.RecordDate).Select(MapToDto).ToList();
        return SuccessList($"Retrieved {list.Count} record(s) in range.", list);
    }

    private static HealthRecordDto MapToDto(HealthRecord r)
    {
        return new HealthRecordDto
        {
            HealthRecordID = r.HealthRecordID,
            UserID = r.UserID,
            RecordDate = r.RecordDate,
            Weight = r.Weight,
            Height = r.Height,
            BMI = r.BMI,
            SystolicBP = r.SystolicBP,
            DiastolicBP = r.DiastolicBP,
            Notes = r.Notes
        };
    }

    private static HealthRecordResultDto Fail(string message) => new() { Success = false, Message = message };

    private static HealthRecordResultDto Success(string message, HealthRecordDto? data = null) => new() { Success = true, Message = message, Data = data };

    private static HealthRecordResultDto SuccessList(string message, IReadOnlyList<HealthRecordDto> items) => new() { Success = true, Message = message, Items = items };
}
