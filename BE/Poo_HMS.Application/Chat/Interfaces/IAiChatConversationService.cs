using Poo_HMS.Application.Chat.DTOs;

namespace Poo_HMS.Application.Chat.Interfaces;

public interface IAiChatConversationService
{
    Task<IReadOnlyList<AiChatConversationDto>> GetConversationsAsync(
        int userId, CancellationToken cancellationToken = default);

    Task<AiChatConversationDetailDto?> GetConversationAsync(
        int userId, long conversationId, CancellationToken cancellationToken = default);

    Task<bool> DeleteConversationAsync(
        int userId, long conversationId, CancellationToken cancellationToken = default);

    Task<AiChatSendResult> SendMessageAsync(
        int userId, AiChatRequestDto request, CancellationToken cancellationToken = default);
}
