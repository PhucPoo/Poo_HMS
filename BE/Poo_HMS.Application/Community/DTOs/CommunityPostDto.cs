namespace Poo_HMS.Application.Community.DTOs;

public sealed class CommunityPostDto
{
    public int Id { get; set; }
    public int AuthorId { get; set; }
    public string AuthorName { get; set; } = string.Empty;
    public string? AuthorAvatar { get; set; }
    public string Content { get; set; } = string.Empty;
    public string? Image { get; set; }
    public DateTime CreatedAt { get; set; }
    public IReadOnlyList<CommunityCommentDto> Comments { get; set; } = [];
    public IReadOnlyList<CommunityReactionCountDto> Reactions { get; set; } = [];
    public string? MyReaction { get; set; }
}
