using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IKnowledgeRepository
{
    Task<IReadOnlyList<AiKnowledgeMessage>> SearchAsync(
        string query,
        int limit = 4,
        CancellationToken cancellationToken = default);
}
