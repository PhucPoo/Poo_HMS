using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class AiKnowledgeMessage : BaseEntity
{
    public int AiKnowledgeMessageID { get; set; }
    public string Question { get; set; } = null!;
    public string Answer { get; set; } = null!;
    public string? Keywords { get; set; }
    public bool IsActive { get; set; } = true;
    public string? Embedding { get; set; }
    public string? EmbeddingModel { get; set; }
    public string? EmbeddingContentHash { get; set; }
}
