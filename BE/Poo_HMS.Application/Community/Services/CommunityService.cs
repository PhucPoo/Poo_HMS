using System.Text;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Poo_HMS.Application.Common.Image;
using Poo_HMS.Application.Community.DTOs;
using Poo_HMS.Application.Community.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;

namespace Poo_HMS.Application.Community.Services;

public sealed class CommunityService : ICommunityService
{
    private const long MaxImageSize = 5 * 1024 * 1024;
    private static readonly HashSet<string> AllowedReactions = new(StringComparer.Ordinal)
    {
        "like", "love", "haha", "wow", "sad", "angry"
    };

    private readonly AppDbContext _dbContext;
    private readonly IImageService _imageService;

    public CommunityService(AppDbContext dbContext, IImageService imageService)
    {
        _dbContext = dbContext;
        _imageService = imageService;
    }

    public async Task<IReadOnlyList<CommunityPostDto>> GetPostsAsync(
        int userId,
        CancellationToken cancellationToken = default)
    {
        var posts = await _dbContext.Posts
            .AsNoTracking()
            .Where(post => post.Status == "Published")
            .OrderByDescending(post => post.CreatedAt)
            .Take(50)
            .AsSplitQuery()
            .Include(post => post.User)
            .Include(post => post.Comments.Where(comment => comment.Status == "Visible"))
                .ThenInclude(comment => comment.User)
            .Include(post => post.Likes)
            .ToListAsync(cancellationToken);

        return posts.Select(post => new CommunityPostDto
        {
            Id = post.PostID,
            AuthorId = post.UserID,
            AuthorName = post.User.FullName,
            AuthorAvatar = post.User.Avatar,
            Content = post.Content,
            Image = post.Image,
            CreatedAt = post.CreatedAt,
            Comments = post.Comments
                .OrderBy(comment => comment.CreatedAt)
                .Select(comment => new CommunityCommentDto
                {
                    Id = comment.CommentID,
                    AuthorId = comment.UserID,
                    AuthorName = comment.User.FullName,
                    AuthorAvatar = comment.User.Avatar,
                    Content = comment.Content,
                    CreatedAt = comment.CreatedAt
                })
                .ToList(),
            Reactions = post.Likes
                .GroupBy(like => like.Reaction)
                .Select(group => new CommunityReactionCountDto
                {
                    Type = group.Key,
                    Count = group.Count()
                })
                .ToList(),
            MyReaction = post.Likes
                .Where(like => like.UserID == userId)
                .Select(like => (string?)like.Reaction)
                .FirstOrDefault()
        }).ToList();
    }

    public Task<CommunityOperationResultDto> CreatePostAsync(
        int userId,
        CreateCommunityPostRequestDto request,
        CancellationToken cancellationToken = default)
    {
        return SavePostAsync(userId, request.Content, request.Image, cancellationToken);
    }

    public Task<CommunityOperationResultDto> CreateTextPostAsync(
        int userId,
        CreateCommunityTextPostRequestDto request,
        CancellationToken cancellationToken = default)
    {
        return SavePostAsync(userId, request.Content, null, cancellationToken);
    }

    public async Task<CommunityOperationResultDto> AddCommentAsync(
        int userId,
        int postId,
        CreateCommunityCommentRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var content = request.Content?.Trim();
        if (string.IsNullOrWhiteSpace(content) || content.Length > 2000)
        {
            return Failure("Bình luận phải có nội dung từ 1 đến 2000 ký tự.");
        }

        var postExists = await _dbContext.Posts
            .AnyAsync(post => post.PostID == postId && post.Status == "Published", cancellationToken);
        if (!postExists)
        {
            return MissingPost();
        }

        _dbContext.Comments.Add(new Comment
        {
            PostID = postId,
            UserID = userId,
            Content = content,
            Status = "Visible"
        });

        await _dbContext.SaveChangesAsync(cancellationToken);
        return Success();
    }

    public async Task<CommunityOperationResultDto> ToggleReactionAsync(
        int userId,
        int postId,
        SetCommunityReactionRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (request.Reaction is null || !AllowedReactions.Contains(request.Reaction))
        {
            return Failure("Loại cảm xúc không hợp lệ.");
        }

        var postExists = await _dbContext.Posts
            .AnyAsync(post => post.PostID == postId && post.Status == "Published", cancellationToken);
        if (!postExists)
        {
            return MissingPost();
        }

        var existingReaction = await _dbContext.Likes
            .SingleOrDefaultAsync(like => like.PostID == postId && like.UserID == userId, cancellationToken);

        if (existingReaction is not null && existingReaction.Reaction == request.Reaction)
        {
            _dbContext.Likes.Remove(existingReaction);
        }
        else if (existingReaction is not null)
        {
            existingReaction.Reaction = request.Reaction;
        }
        else
        {
            _dbContext.Likes.Add(new Like
            {
                PostID = postId,
                UserID = userId,
                Reaction = request.Reaction
            });
        }

        await _dbContext.SaveChangesAsync(cancellationToken);
        return Success();
    }

    private async Task<CommunityOperationResultDto> SavePostAsync(
        int userId,
        string? submittedContent,
        IFormFile? image,
        CancellationToken cancellationToken)
    {
        var content = submittedContent?.Trim() ?? string.Empty;
        if (content.Length > 5000)
        {
            return Failure("Nội dung bài viết không được vượt quá 5000 ký tự.");
        }

        if (string.IsNullOrWhiteSpace(content) && image is null)
        {
            return Failure("Bài viết cần có nội dung hoặc hình ảnh.");
        }

        var imageExtension = image is null
            ? null
            : await GetImageExtensionAsync(image, cancellationToken);
        if (image is not null && imageExtension is null)
        {
            return Failure("Không đọc được ảnh. Chỉ chấp nhận ảnh JPEG, PNG, WebP hoặc GIF hợp lệ, tối đa 5 MB.");
        }

        string? imagePath = null;
        if (image is not null)
        {
            imagePath = await _imageService.SaveImageAsync(image, "community", imageExtension);
        }

        var post = new Post
        {
            UserID = userId,
            Content = content,
            Image = imagePath,
            Type = "Community",
            Status = "Published"
        };

        _dbContext.Posts.Add(post);
        try
        {
            await _dbContext.SaveChangesAsync(cancellationToken);
        }
        catch
        {
            if (imagePath is not null)
            {
                await _imageService.DeleteImageAsync(imagePath);
            }

            throw;
        }

        return new CommunityOperationResultDto
        {
            Success = true,
            PostId = post.PostID
        };
    }

    private static async Task<string?> GetImageExtensionAsync(
        IFormFile image,
        CancellationToken cancellationToken)
    {
        if (image.Length is <= 0 or > MaxImageSize)
        {
            return null;
        }

        var header = new byte[12];
        await using var stream = image.OpenReadStream();
        var bytesRead = 0;
        while (bytesRead < header.Length)
        {
            var read = await stream.ReadAsync(header.AsMemory(bytesRead), cancellationToken);
            if (read == 0)
            {
                break;
            }

            bytesRead += read;
        }

        if (bytesRead >= 3 && header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF)
        {
            return ".jpg";
        }

        if (bytesRead >= 8 &&
            header.AsSpan(0, 8).SequenceEqual(new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A }))
        {
            return ".png";
        }

        if (bytesRead >= 12 &&
            Encoding.ASCII.GetString(header, 0, 4) == "RIFF" &&
            Encoding.ASCII.GetString(header, 8, 4) == "WEBP")
        {
            return ".webp";
        }

        if (bytesRead >= 6)
        {
            var gifSignature = Encoding.ASCII.GetString(header, 0, 6);
            if (gifSignature is "GIF87a" or "GIF89a")
            {
                return ".gif";
            }
        }

        return null;
    }

    private static CommunityOperationResultDto Success()
    {
        return new CommunityOperationResultDto { Success = true };
    }

    private static CommunityOperationResultDto Failure(string message)
    {
        return new CommunityOperationResultDto { Message = message };
    }

    private static CommunityOperationResultDto MissingPost()
    {
        return new CommunityOperationResultDto
        {
            NotFound = true,
            Message = "Không tìm thấy bài viết."
        };
    }
}
