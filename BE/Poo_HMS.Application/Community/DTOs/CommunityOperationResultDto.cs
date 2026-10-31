namespace Poo_HMS.Application.Community.DTOs;

public sealed class CommunityOperationResultDto
{
    public bool Success { get; init; }
    public bool NotFound { get; init; }
    public string Message { get; init; } = string.Empty;
    public int? PostId { get; init; }
}
