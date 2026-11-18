using Poo_HMS.Application.Chat.DTOs;

namespace Poo_HMS.Application.Chat.Interfaces;

public interface IAiChatService
{
    Task<AiChatReplyDto> GetReplyAsync(
        int userId,
        IReadOnlyList<AiChatMessageDto> messages,
        CancellationToken cancellationToken = default);
}
