using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Poo_HMS.Application.Chat.DTOs;
using Poo_HMS.Application.Chat.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;

namespace Poo_HMS.Application.Chat.Services;

public class AiChatService : IAiChatService
{
    private const string NoMatchReply =
        "Xin lỗi, hiện cơ sở dữ liệu kiến thức chưa có câu trả lời phù hợp. Bạn hãy thử diễn đạt câu hỏi theo cách khác.";

    private static readonly Regex TokenPattern = new(
        @"[\p{L}\p{N}]+",
        RegexOptions.Compiled | RegexOptions.CultureInvariant);

    private static readonly HashSet<string> StopWords = new(StringComparer.Ordinal)
    {
        "a", "ai", "an", "ban", "bi", "cac", "cho", "co", "cua", "gi", "hay", "la", "lam",
        "minh", "mot", "nao", "nay", "neu", "nhu", "nhung", "o", "rang", "sao", "the", "thi",
        "toi", "trong", "va", "voi", "ve", "duoc", "khong", "moi", "nen", "the", "can", "how",
        "what", "is", "are", "do", "i", "me", "my", "should", "for", "to", "of"
    };

    private readonly AppDbContext _dbContext;

    public AiChatService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<string> GetReplyAsync(
        IReadOnlyList<AiChatMessageDto> messages,
        CancellationToken cancellationToken = default)
    {
        var question = messages[^1].Content;
        var questionTokens = GetTokens(question);
        if (questionTokens.Count == 0)
        {
            return NoMatchReply;
        }

        var knowledgeMessages = await _dbContext.AiKnowledgeMessages
            .AsNoTracking()
            .Where(message => message.IsActive)
            .ToListAsync(cancellationToken);

        AiKnowledgeMessage? bestMatch = null;
        var bestMatchCount = 0;
        var bestCoverage = 0d;

        foreach (var knowledgeMessage in knowledgeMessages)
        {
            var messageTokens = GetTokens(
                string.Join(' ', knowledgeMessage.Question, knowledgeMessage.Keywords));
            var matchCount = questionTokens.Count(messageTokens.Contains);
            var coverage = (double)matchCount / questionTokens.Count;

            if (matchCount < Math.Min(2, questionTokens.Count) ||
                coverage < 0.3 ||
                coverage < bestCoverage ||
                (coverage == bestCoverage && matchCount <= bestMatchCount))
            {
                continue;
            }

            bestMatch = knowledgeMessage;
            bestMatchCount = matchCount;
            bestCoverage = coverage;
        }

        return bestMatch?.Answer ?? NoMatchReply;
    }

    private static HashSet<string> GetTokens(string text)
    {
        var normalizedText = RemoveDiacritics(text)
            .Replace('đ', 'd')
            .Replace('Đ', 'D')
            .ToLowerInvariant();

        return TokenPattern.Matches(normalizedText)
            .Select(match => match.Value)
            .Where(token => token.Length > 1 && !StopWords.Contains(token))
            .ToHashSet(StringComparer.Ordinal);
    }

    private static string RemoveDiacritics(string text)
    {
        var normalizedText = text.Normalize(NormalizationForm.FormD);
        var result = new StringBuilder(normalizedText.Length);

        foreach (var character in normalizedText)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(character) != UnicodeCategory.NonSpacingMark)
            {
                result.Append(character);
            }
        }

        return result.ToString().Normalize(NormalizationForm.FormC);
    }
}
