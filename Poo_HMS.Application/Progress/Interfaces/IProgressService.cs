using Poo_HMS.Application.Progress.DTOs;

namespace Poo_HMS.Application.Progress.Interfaces;

public interface IProgressService
{
    Task<ProgressResultDto> GetOverviewAsync(int userId, CancellationToken cancellationToken = default);

    Task<ProgressResultDto> GetGoalProgressAsync(int userId, CancellationToken cancellationToken = default);

    Task<ProgressResultDto> GetWeightHistoryAsync(int userId, DateOnly? from = null, DateOnly? to = null, CancellationToken cancellationToken = default);

    Task<ProgressResultDto> RecordWeightAsync(int userId, decimal weight, DateOnly? date = null, CancellationToken cancellationToken = default);

    Task<ProgressResultDto> RecordWorkoutAsync(int userId, decimal caloriesBurned, decimal minutes, DateOnly? date = null, CancellationToken cancellationToken = default);

    Task<ProgressResultDto> RecordWaterAsync(int userId, decimal liters, DateOnly? date = null, CancellationToken cancellationToken = default);

    Task<ProgressResultDto> GetProgressStatsAsync(int userId, DateOnly from, DateOnly to, CancellationToken cancellationToken = default);

    // Admin
    Task<ProgressResultDto> GetAllAsync(CancellationToken cancellationToken = default);

    Task<ProgressResultDto> GetByUserAsync(int userId, CancellationToken cancellationToken = default);
}
