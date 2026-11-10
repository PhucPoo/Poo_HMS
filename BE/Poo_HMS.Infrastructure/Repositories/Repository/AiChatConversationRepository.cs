using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class AiChatConversationRepository : Repository<AiChatConversation>, IAiChatConversationRepository
{
    public AiChatConversationRepository(AppDbContext context) : base(context)
    {
    }

    public async Task<IReadOnlyList<AiChatConversation>> GetForUserAsync(
        int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet.AsNoTracking()
            .Where(conversation => conversation.UserID == userId)
            .OrderByDescending(conversation => conversation.UpdatedAt)
            .Select(conversation => new AiChatConversation
            {
                AiChatConversationID = conversation.AiChatConversationID,
                Title = conversation.Title,
                TotalTokens = conversation.TotalTokens,
                UpdatedAt = conversation.UpdatedAt
            })
            .ToListAsync(cancellationToken);
    }

    public async Task<AiChatConversation?> GetForUserAsync(
        int userId, long conversationId, bool tracking, CancellationToken cancellationToken = default)
    {
        var query = tracking ? _dbSet.AsQueryable() : _dbSet.AsNoTracking();
        return await query.FirstOrDefaultAsync(
            conversation => conversation.AiChatConversationID == conversationId && conversation.UserID == userId,
            cancellationToken);
    }
}
