namespace Poo_HMS.Application.Chat.Interfaces;

public interface IAiChatSuggestionService
{
    Task<IReadOnlyList<string>> GetSuggestionsAsync(int userId, CancellationToken cancellationToken = default);
}
