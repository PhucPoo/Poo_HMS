using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Poo_HMS.Application.Exercises.DTOs;

namespace Poo_HMS.Application.Exercises.Interfaces
{
    public interface IExerciseService
    {
        Task<ExerciseDto?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
        Task<IEnumerable<ExerciseDto>> GetListAsync(ExerciseFilterDto filter, CancellationToken cancellationToken = default);
        Task<IEnumerable<ExerciseDto>> GetAllForAdminAsync(CancellationToken cancellationToken = default);
        Task<ExerciseDto> CreateAsync(ExerciseCreateDto dto, CancellationToken cancellationToken = default);
        Task<ExerciseDto?> UpdateAsync(ExerciseUpdateDto dto, CancellationToken cancellationToken = default);
        Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default);
        Task<IEnumerable<ExerciseDto>> SuggestByBmiAsync(double bmi, string goal, string fitnessLevel, CancellationToken cancellationToken = default);
    }
}
