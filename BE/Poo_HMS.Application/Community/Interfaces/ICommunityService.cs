using Poo_HMS.Application.Community.DTOs;

namespace Poo_HMS.Application.Community.Interfaces;

public interface ICommunityService
{
    Task<IReadOnlyList<CommunityPostDto>> GetPostsAsync(
        int userId,
        CancellationToken cancellationToken = default);

    Task<CommunityOperationResultDto> CreatePostAsync(
        int userId,
        CreateCommunityPostRequestDto request,
        CancellationToken cancellationToken = default);

    Task<CommunityOperationResultDto> CreateTextPostAsync(
        int userId,
        CreateCommunityTextPostRequestDto request,
        CancellationToken cancellationToken = default);

    Task<CommunityOperationResultDto> AddCommentAsync(
        int userId,
        int postId,
        CreateCommunityCommentRequestDto request,
        CancellationToken cancellationToken = default);

    Task<CommunityOperationResultDto> ToggleReactionAsync(
        int userId,
        int postId,
        SetCommunityReactionRequestDto request,
        CancellationToken cancellationToken = default);
}
