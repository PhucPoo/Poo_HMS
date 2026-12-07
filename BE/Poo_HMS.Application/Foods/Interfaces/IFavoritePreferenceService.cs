using Poo_HMS.Application.Foods.DTOs;

namespace Poo_HMS.Application.Foods.Interfaces;

public interface IFavoritePreferenceService
{
    Task<IReadOnlyList<FavoritePreferenceDto>> GetAsync(int userId, CancellationToken cancellationToken);
    Task<IReadOnlyList<FavoritePreferenceDto>> AddAsync(int userId, IReadOnlyList<string>? names, CancellationToken cancellationToken);
    Task<IReadOnlyList<FavoritePreferenceDto>> ReplaceAsync(int userId, IReadOnlyList<string>? names, CancellationToken cancellationToken);
    Task<bool> DeleteAsync(int userId, int id, CancellationToken cancellationToken);
}
