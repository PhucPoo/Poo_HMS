using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IAiChatConversationRepository : IRepository<AiChatConversation>
{
    Task<IReadOnlyList<AiChatConversation>> GetForUserAsync(
        int userId, CancellationToken cancellationToken = default);

    Task<AiChatConversation?> GetForUserAsync(
        int userId, long conversationId, bool tracking, CancellationToken cancellationToken = default);
}
