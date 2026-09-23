using Poo_HMS.Application.HealthRecords.DTOs;

namespace Poo_HMS.Application.HealthRecords.Interfaces;

public interface IHealthRecordService
{
    Task<HealthRecordResultDto> GetHistoryAsync(int userId, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> GetDetailAsync(int recordId, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> CreateAsync(int userId, CreateHealthRecordRequestDto request, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> UpdateAsync(int recordId, UpdateHealthRecordRequestDto request, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> DeleteAsync(int recordId, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> RecordWeightAsync(int userId, decimal weight, DateTime? date = null, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> RecordHeightAsync(int userId, decimal height, DateTime? date = null, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> RecordBmiAsync(int userId, decimal bmi, DateTime? date = null, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> RecordMetricsAsync(int userId, CreateHealthRecordRequestDto request, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> GetWeightHistoryAsync(int userId, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> GetStatsAsync(int userId, DateTime from, DateTime to, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> GetProgressAsync(int userId, DateTime from, DateTime to, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> GetAllAsync(CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> GetByUserAsync(int userId, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> SearchAsync(string keyword, CancellationToken cancellationToken = default);

    Task<HealthRecordResultDto> FilterByTimeAsync(DateTime from, DateTime to, CancellationToken cancellationToken = default);
}
