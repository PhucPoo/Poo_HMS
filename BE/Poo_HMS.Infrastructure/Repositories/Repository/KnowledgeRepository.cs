using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.ExternalServices;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public sealed class KnowledgeRepository : IKnowledgeRepository
{
    private const double MinimumSimilarity = 0.2;
    private readonly AppDbContext _dbContext;
    private readonly IOllamaClient _ollamaClient;

    public KnowledgeRepository(AppDbContext dbContext, IOllamaClient ollamaClient)
    {
        _dbContext = dbContext;
        _ollamaClient = ollamaClient;
    }

    public async Task<IReadOnlyList<AiKnowledgeMessage>> SearchAsync(
        string query,
        int limit = 4,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(query))
        {
            throw new ArgumentException("A knowledge search query is required.", nameof(query));
        }

        if (limit < 1)
        {
            throw new ArgumentOutOfRangeException(nameof(limit), "The result limit must be positive.");
        }

        var documents = await _dbContext.AiKnowledgeMessages
            .Where(document => document.IsActive)
            .ToListAsync(cancellationToken);
        if (documents.Count == 0)
        {
            return [];
        }

        var documentsToEmbed = documents
            .Where(document =>
                string.IsNullOrWhiteSpace(document.Embedding) ||
                !string.Equals(document.EmbeddingModel, _ollamaClient.EmbeddingModel, StringComparison.Ordinal) ||
                !string.Equals(document.EmbeddingContentHash, GetContentHash(document), StringComparison.Ordinal))
            .ToList();
        var embeddingInputs = documentsToEmbed
            .Select(CreateDocumentText)
            .Append(query)
            .ToList();
        var embeddings = await _ollamaClient.EmbedAsync(embeddingInputs, cancellationToken);
        var queryEmbedding = embeddings[^1];

        var newEmbeddings = new Dictionary<int, float[]>();
        for (var index = 0; index < documentsToEmbed.Count; index++)
        {
            var document = documentsToEmbed[index];
            var embedding = embeddings[index];
            document.Embedding = JsonSerializer.Serialize(embedding);
            document.EmbeddingModel = _ollamaClient.EmbeddingModel;
            document.EmbeddingContentHash = GetContentHash(document);
            newEmbeddings[document.AiKnowledgeMessageID] = embedding;
        }

        if (documentsToEmbed.Count > 0)
        {
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        var matches = new List<(AiKnowledgeMessage Document, double Similarity)>();
        foreach (var document in documents)
        {
            var vector = newEmbeddings.TryGetValue(document.AiKnowledgeMessageID, out var newEmbedding)
                ? newEmbedding
                : JsonSerializer.Deserialize<float[]>(document.Embedding!)
                    ?? throw new InvalidOperationException(
                        $"Knowledge document {document.AiKnowledgeMessageID} has an invalid embedding.");

            if (vector.Length != queryEmbedding.Length)
            {
                throw new InvalidOperationException(
                    $"Knowledge document {document.AiKnowledgeMessageID} uses an incompatible embedding dimension.");
            }

            var similarity = CosineSimilarity(vector, queryEmbedding);
            if (similarity >= MinimumSimilarity)
            {
                matches.Add((document, similarity));
            }
        }

        return matches
            .OrderByDescending(match => match.Similarity)
            .Take(limit)
            .Select(match => match.Document)
            .ToList();
    }

    private static string CreateDocumentText(AiKnowledgeMessage document) =>
        string.Join('\n', document.Question, document.Answer, document.Keywords);

    private static string GetContentHash(AiKnowledgeMessage document) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(CreateDocumentText(document))));

    private static double CosineSimilarity(IReadOnlyList<float> left, IReadOnlyList<float> right)
    {
        double dotProduct = 0;
        double leftMagnitude = 0;
        double rightMagnitude = 0;

        for (var index = 0; index < left.Count; index++)
        {
            dotProduct += left[index] * right[index];
            leftMagnitude += left[index] * left[index];
            rightMagnitude += right[index] * right[index];
        }

        return leftMagnitude == 0 || rightMagnitude == 0
            ? 0
            : dotProduct / (Math.Sqrt(leftMagnitude) * Math.Sqrt(rightMagnitude));
    }
}
