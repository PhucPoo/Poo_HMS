using System.Text;
using Poo_HMS.Application.Foods.DTOs;
using Poo_HMS.Application.Foods.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Foods.Services;

public class FavoritePreferenceService(IRepository<FavoriteFood> repository) : IFavoritePreferenceService
{
    public static string Normalize(string value) =>
        string.Join(" ", value.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries))
            .Normalize(NormalizationForm.FormC).ToUpperInvariant();

    public async Task<IReadOnlyList<FavoritePreferenceDto>> GetAsync(int userId, CancellationToken cancellationToken)
    {
        var items = await repository.FindAsync(x => x.UserID == userId && x.PreferenceName != null, cancellationToken);
        return Map(items);
    }

    public async Task<IReadOnlyList<FavoritePreferenceDto>> AddAsync(int userId, IReadOnlyList<string>? names, CancellationToken cancellationToken)
    {
        var requested = Validate(names);
        var existing = await repository.FindAsync(x => x.UserID == userId && x.PreferenceName != null, cancellationToken);
        if (existing.Count + requested.Count > 100)
            throw new ArgumentException("Tối đa 100 sở thích.");
        var keys = existing.Select(x => x.NormalizedPreferenceName).ToHashSet(StringComparer.Ordinal);
        if (requested.Any(x => keys.Contains(x.Key)))
            throw new ArgumentException("Sở thích đã tồn tại.");
        await repository.AddRangeAsync(requested.Select(x => new FavoriteFood
        {
            UserID = userId, PreferenceName = x.Name, NormalizedPreferenceName = x.Key
        }), cancellationToken);
        await repository.SaveChangesAsync(cancellationToken);
        return await GetAsync(userId, cancellationToken);
    }

    public async Task<IReadOnlyList<FavoritePreferenceDto>> ReplaceAsync(int userId, IReadOnlyList<string>? names, CancellationToken cancellationToken)
    {
        var requested = Validate(names);
        var existing = await repository.FindAsync(x => x.UserID == userId && x.PreferenceName != null, cancellationToken);
        var keys = requested.Select(x => x.Key).ToHashSet(StringComparer.Ordinal);
        repository.RemoveRange(existing.Where(x => !keys.Contains(x.NormalizedPreferenceName!)));
        var existingKeys = existing.Select(x => x.NormalizedPreferenceName).ToHashSet(StringComparer.Ordinal);
        await repository.AddRangeAsync(requested.Where(x => !existingKeys.Contains(x.Key)).Select(x => new FavoriteFood
        {
            UserID = userId, PreferenceName = x.Name, NormalizedPreferenceName = x.Key
        }), cancellationToken);
        await repository.SaveChangesAsync(cancellationToken);
        return await GetAsync(userId, cancellationToken);
    }

    public async Task<bool> DeleteAsync(int userId, int id, CancellationToken cancellationToken)
    {
        var item = await repository.FirstOrDefaultAsync(
            x => x.UserID == userId && x.FavoriteFoodID == id && x.PreferenceName != null, cancellationToken);
        if (item is null) return false;
        repository.Remove(item);
        await repository.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static List<(string Name, string Key)> Validate(IReadOnlyList<string>? names)
    {
        if (names is null || names.Count > 100)
            throw new ArgumentException("Danh sách sở thích phải có tối đa 100 mục.");
        var result = new List<(string Name, string Key)>();
        var keys = new HashSet<string>(StringComparer.Ordinal);
        foreach (var value in names)
        {
            if (string.IsNullOrWhiteSpace(value))
                throw new ArgumentException("Sở thích không được để trống.");
            var name = string.Join(" ", value.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries))
                .Normalize(NormalizationForm.FormC);
            var key = Normalize(name);
            if (name.Length > 100 || key.Length > 100 || name.Any(char.IsControl))
                throw new ArgumentException("Mỗi sở thích phải có tối đa 100 ký tự hợp lệ.");
            if (!keys.Add(key))
                throw new ArgumentException("Danh sách có sở thích trùng lặp.");
            result.Add((name, key));
        }
        return result;
    }

    private static IReadOnlyList<FavoritePreferenceDto> Map(IEnumerable<FavoriteFood> items) =>
        items.OrderBy(x => x.PreferenceName).Select(x => new FavoritePreferenceDto(x.FavoriteFoodID, x.PreferenceName!)).ToList();
}
