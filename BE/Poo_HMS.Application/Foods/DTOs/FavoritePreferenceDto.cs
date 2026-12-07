namespace Poo_HMS.Application.Foods.DTOs;

public record FavoritePreferenceDto(int Id, string Name);

public class FavoritePreferencesRequestDto
{
    public List<string>? Names { get; set; }
}
