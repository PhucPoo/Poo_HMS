using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Poo_HMS.Application.Exercises.DTOs;
using Poo_HMS.Application.Exercises.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Exercises.Services
{
    public class ExerciseService : IExerciseService
    {
        private readonly IExerciseRepository _exerciseRepository;

        public ExerciseService(IExerciseRepository exerciseRepository)
        {
            _exerciseRepository = exerciseRepository;
        }

        public async Task<ExerciseDto?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
        {
            var ex = await _exerciseRepository.GetByIdAsync(id, cancellationToken);
            if (ex is null) return null;
            return MapToDto(ex);
        }

        public async Task<IEnumerable<ExerciseDto>> GetListAsync(ExerciseFilterDto filter, CancellationToken cancellationToken = default)
        {
            var exercises = await _exerciseRepository.GetFilteredAsync(
                filter.Query,
                filter.Type,
                filter.Difficulty,
                filter.MinCaloriesPerMinute,
                filter.MaxCaloriesPerMinute,
                cancellationToken);

            return exercises.Select(MapToDto).ToList();
        }

        public async Task<IEnumerable<ExerciseDto>> GetAllForAdminAsync(CancellationToken cancellationToken = default)
        {
            var exercises = await _exerciseRepository.GetAllAsync(cancellationToken);
            return exercises
                .OrderBy(exercise => exercise.ExerciseName)
                .Select(MapToDto)
                .ToList();
        }

        public async Task<ExerciseDto> CreateAsync(ExerciseCreateDto dto, CancellationToken cancellationToken = default)
        {
            var entity = new Exercise
            {
                ExerciseName = dto.Name,
                MuscleGroup = dto.MuscleGroup,
                Difficulty = dto.Difficulty,
                Description = dto.Description,
                CaloriesPerMinute = dto.CaloriesPerMinute,
                Image = dto.Image,
                Link = dto.Link,
                IsActive = dto.IsActive
            };

            await _exerciseRepository.AddAsync(entity, cancellationToken);
            await _exerciseRepository.SaveChangesAsync(cancellationToken);

            return MapToDto(entity);
        }

        public async Task<ExerciseDto?> UpdateAsync(ExerciseUpdateDto dto, CancellationToken cancellationToken = default)
        {
            var existing = await _exerciseRepository.GetByIdAsync(dto.Id, cancellationToken);
            if (existing == null) return null;

            existing.ExerciseName = dto.Name;
            existing.MuscleGroup = dto.MuscleGroup;
            existing.Difficulty = dto.Difficulty;
            existing.Description = dto.Description;
            existing.CaloriesPerMinute = dto.CaloriesPerMinute;
            existing.Image = dto.Image;
            existing.Link = dto.Link;
            existing.IsActive = dto.IsActive;

            _exerciseRepository.Update(existing);
            await _exerciseRepository.SaveChangesAsync(cancellationToken);

            return MapToDto(existing);
        }

        public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
        {
            var existing = await _exerciseRepository.GetByIdAsync(id, cancellationToken);
            if (existing == null) return false;

            _exerciseRepository.Remove(existing);
            await _exerciseRepository.SaveChangesAsync(cancellationToken);
            return true;
        }

        public async Task<IEnumerable<ExerciseDto>> SuggestByBmiAsync(double bmi, string goal, string fitnessLevel, CancellationToken cancellationToken = default)
        {
            var candidates = await _exerciseRepository.GetActiveAsync(cancellationToken);

            if (string.Equals(goal, "weight_loss", StringComparison.OrdinalIgnoreCase))
            {
                candidates = candidates.Where(x => x.MuscleGroup.Equals("Cardio", StringComparison.OrdinalIgnoreCase)).ToList();
            }
            else if (string.Equals(goal, "muscle_gain", StringComparison.OrdinalIgnoreCase))
            {
                candidates = candidates.Where(x => x.MuscleGroup.Equals("Strength", StringComparison.OrdinalIgnoreCase)).ToList();
            }

            if (string.Equals(fitnessLevel, "beginner", StringComparison.OrdinalIgnoreCase))
            {
                candidates = candidates.Where(x => !string.Equals(x.Difficulty, "Hard", StringComparison.OrdinalIgnoreCase)).ToList();
            }
            else if (string.Equals(fitnessLevel, "advanced", StringComparison.OrdinalIgnoreCase))
            {
                candidates = candidates.OrderByDescending(x => x.CaloriesPerMinute).ToList();
            }

            return candidates.Take(10).Select(MapToDto).ToList();
        }

        private static ExerciseDto MapToDto(Exercise e)
        {
            return new ExerciseDto
            {
                Id = e.ExerciseID,
                Name = e.ExerciseName,
                MuscleGroup = e.MuscleGroup,
                CaloriesPerMinute = e.CaloriesPerMinute,
                Difficulty = e.Difficulty,
                Description = e.Description,
                Image = e.Image,
                Link = e.Link,
                IsActive = e.IsActive
            };
        }
    }
}
