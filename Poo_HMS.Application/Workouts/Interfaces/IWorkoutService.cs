using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Poo_HMS.Application.Workouts.DTOs;

namespace Poo_HMS.Application.Workouts.Interfaces
{
    public interface IWorkoutService
    {
        Task<WorkoutDto?> GetByIdAsync(int workoutId, CancellationToken cancellationToken = default);
        Task<IEnumerable<WorkoutDto>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default);
        Task<IEnumerable<WorkoutDto>> GetListAsync(WorkoutFilterDto filter, CancellationToken cancellationToken = default);
        Task<WorkoutDto> CreateAsync(WorkoutCreateDto dto, CancellationToken cancellationToken = default);
        Task<WorkoutDto?> UpdateAsync(WorkoutUpdateDto dto, CancellationToken cancellationToken = default);
        Task<bool> DeleteAsync(int workoutId, CancellationToken cancellationToken = default);
        Task<WorkoutDto?> GetWithDetailsAsync(int workoutId, CancellationToken cancellationToken = default);
        Task<IEnumerable<WorkoutDto>> SuggestWorkoutsAsync(double bmi, string goal, string fitnessLevel, CancellationToken cancellationToken = default);
    }
}
