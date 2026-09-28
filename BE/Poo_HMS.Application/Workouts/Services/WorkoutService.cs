using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Poo_HMS.Application.Workouts.DTOs;
using Poo_HMS.Application.Workouts.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Workouts.Services
{
    public class WorkoutService : IWorkoutService
    {
        private readonly IWorkoutRepository _workoutRepository;
        private readonly IExerciseRepository _exerciseRepository;

        public WorkoutService(IWorkoutRepository workoutRepository, IExerciseRepository exerciseRepository)
        {
            _workoutRepository = workoutRepository;
            _exerciseRepository = exerciseRepository;
        }

        public async Task<WorkoutDto?> GetByIdAsync(int workoutId, CancellationToken cancellationToken = default)
        {
            var w = await _workoutRepository.GetByIdAsync(workoutId, cancellationToken);
            if (w is null) return null;
            return MapToDto(w);
        }

        public async Task<IEnumerable<WorkoutDto>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
        {
            var list = await _workoutRepository.GetByUserIdAsync(userId, cancellationToken);
            return list.Select(MapToDto).ToList();
        }

        public async Task<IEnumerable<WorkoutDto>> GetListAsync(WorkoutFilterDto filter, CancellationToken cancellationToken = default)
        {
            if (filter.UserID.HasValue && filter.FromDate.HasValue && filter.ToDate.HasValue)
            {
                var items = await _workoutRepository.GetByUserAndDateRangeAsync(filter.UserID.Value, filter.FromDate.Value, filter.ToDate.Value, cancellationToken);
                return items.Select(MapToDto).ToList();
            }

            if (filter.UserID.HasValue)
            {
                return (await _workoutRepository.GetByUserIdAsync(filter.UserID.Value, cancellationToken)).Select(MapToDto).ToList();
            }

            var all = await _workoutRepository.GetAllAsync(cancellationToken);
            var q = all.AsQueryable();
            if (filter.MinDurationMinutes.HasValue) q = q.Where(x => x.DurationMinutes >= filter.MinDurationMinutes.Value);
            if (filter.MaxDurationMinutes.HasValue) q = q.Where(x => x.DurationMinutes <= filter.MaxDurationMinutes.Value);

            return q.Select(MapToDto).ToList();
        }

        public async Task<WorkoutDto> CreateAsync(WorkoutCreateDto dto, CancellationToken cancellationToken = default)
        {
            var entity = new Workout
            {
                UserID = dto.UserID,
                WorkoutDate = dto.WorkoutDate,
                DurationMinutes = dto.DurationMinutes,
                TotalCalories = dto.TotalCalories,
                Notes = dto.Notes
            };

            if (dto.Details != null && dto.Details.Any())
            {
                entity.WorkoutDetails = dto.Details.Select(d => new WorkoutDetail
                {
                    ExerciseID = d.ExerciseID,
                    Sets = d.Sets,
                    Reps = d.Reps,
                    DurationMinutes = d.DurationMinutes,
                    Calories = d.Calories
                }).ToList();
            }

            await _workoutRepository.AddAsync(entity, cancellationToken);
            await _workoutRepository.SaveChangesAsync(cancellationToken);

            return MapToDto(entity);
        }

        public async Task<WorkoutDto?> UpdateAsync(WorkoutUpdateDto dto, CancellationToken cancellationToken = default)
        {
            var existing = await _workoutRepository.GetWithDetailsAsync(dto.WorkoutID, cancellationToken);
            if (existing == null) return null;

            existing.WorkoutDate = dto.WorkoutDate;
            existing.DurationMinutes = dto.DurationMinutes;
            existing.TotalCalories = dto.TotalCalories;
            existing.Notes = dto.Notes;

            if (dto.Details != null)
            {
                existing.WorkoutDetails.Clear();
                foreach (var d in dto.Details)
                {
                    existing.WorkoutDetails.Add(new WorkoutDetail
                    {
                        ExerciseID = d.ExerciseID,
                        Sets = d.Sets,
                        Reps = d.Reps,
                        DurationMinutes = d.DurationMinutes,
                        Calories = d.Calories
                    });
                }
            }

            _workoutRepository.Update(existing);
            await _workoutRepository.SaveChangesAsync(cancellationToken);

            return MapToDto(existing);
        }

        public async Task<bool> DeleteAsync(int workoutId, CancellationToken cancellationToken = default)
        {
            var existing = await _workoutRepository.GetByIdAsync(workoutId, cancellationToken);
            if (existing == null) return false;

            _workoutRepository.Remove(existing);
            await _workoutRepository.SaveChangesAsync(cancellationToken);
            return true;
        }

        public async Task<WorkoutDto?> GetWithDetailsAsync(int workoutId, CancellationToken cancellationToken = default)
        {
            var w = await _workoutRepository.GetWithDetailsAsync(workoutId, cancellationToken);
            if (w == null) return null;
            var dto = MapToDto(w);
            return dto;
        }

        public async Task<IEnumerable<WorkoutDto>> SuggestWorkoutsAsync(double bmi, string goal, string fitnessLevel, CancellationToken cancellationToken = default)
        {
            var exercises = await _exerciseRepository.GetActiveAsync(cancellationToken);
            IEnumerable<Exercise> candidates = exercises;

            if (string.Equals(goal, "weight_loss", StringComparison.OrdinalIgnoreCase))
                candidates = candidates.Where(e => e.MuscleGroup.Equals("Cardio", StringComparison.OrdinalIgnoreCase));
            else if (string.Equals(goal, "muscle_gain", StringComparison.OrdinalIgnoreCase))
                candidates = candidates.Where(e => e.MuscleGroup.Equals("Strength", StringComparison.OrdinalIgnoreCase));

            if (string.Equals(fitnessLevel, "beginner", StringComparison.OrdinalIgnoreCase))
                candidates = candidates.Where(e => !string.Equals(e.Difficulty, "Hard", StringComparison.OrdinalIgnoreCase));

            var list = candidates.Take(10).ToList();

            var workouts = new List<WorkoutDto>();
            var now = DateOnly.FromDateTime(DateTime.UtcNow);
            for (int i = 0; i < Math.Min(3, list.Count); i++)
            {
                var w = new WorkoutDto
                {
                    WorkoutID = 0,
                    UserID = 0,
                    WorkoutDate = now,
                    DurationMinutes = 30,
                    TotalCalories = list[i].CaloriesPerMinute * 30,
                    Notes = "Suggested workout",
                    Details = new List<WorkoutDetailDto>
                    {
                        new WorkoutDetailDto
                        {
                            ExerciseID = list[i].ExerciseID,
                            ExerciseName = list[i].ExerciseName,
                            MuscleGroup = list[i].MuscleGroup,
                            DurationMinutes = 30,
                            Calories = list[i].CaloriesPerMinute * 30
                        }
                    }
                };
                workouts.Add(w);
            }

            return workouts;
        }

        private static WorkoutDto MapToDto(Workout w)
        {
            return new WorkoutDto
            {
                WorkoutID = w.WorkoutID,
                UserID = w.UserID,
                WorkoutDate = w.WorkoutDate,
                DurationMinutes = w.DurationMinutes,
                TotalCalories = w.TotalCalories,
                Notes = w.Notes,
                Details = w.WorkoutDetails?.Select(d => new WorkoutDetailDto
                {
                    WorkoutDetailID = d.WorkoutDetailID,
                    ExerciseID = d.ExerciseID,
                    Sets = d.Sets,
                    Reps = d.Reps,
                    DurationMinutes = d.DurationMinutes,
                    Calories = d.Calories,
                    ExerciseName = d.Exercise?.ExerciseName,
                    MuscleGroup = d.Exercise?.MuscleGroup,
                    Image = d.Exercise?.Image
                }).ToList() ?? new List<WorkoutDetailDto>(),
                CreatedAt = w.CreatedAt,
                UpdatedAt = w.UpdatedAt
            };
        }
    }
}
