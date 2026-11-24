using Microsoft.Extensions.Configuration;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Poo_HMS.Infrastructure.ExternalServices;

public sealed class OllamaClient : IOllamaClient
{
    private readonly HttpClient _httpClient;
    private static readonly JsonSerializerOptions JsonOptions =
    new(JsonSerializerDefaults.Web);
    public OllamaClient(HttpClient httpClient, IConfiguration configuration)
    {
        _httpClient = httpClient;
        var baseUrl = configuration["Ollama:BaseUrl"] ?? "http://localhost:11434";
        if (!Uri.TryCreate(baseUrl, UriKind.Absolute, out var baseUri) ||
            (baseUri.Scheme != Uri.UriSchemeHttp && baseUri.Scheme != Uri.UriSchemeHttps))
        {
            throw new InvalidOperationException("Ollama:BaseUrl must be an absolute HTTP or HTTPS URL.");
        }

        var normalizedBaseUrl = baseUrl.EndsWith('/') ? baseUrl : baseUrl + "/";
        _httpClient.BaseAddress = new Uri(normalizedBaseUrl, UriKind.Absolute);
        ChatModel = configuration["Ollama:ChatModel"] ?? "qwen3:4b";
        EmbeddingModel = configuration["Ollama:EmbeddingModel"] ?? "nomic-embed-text";
    }

    public string ChatModel { get; }
    public string EmbeddingModel { get; }

    public async Task<OllamaChatResult> ChatAsync(
        IReadOnlyList<OllamaChatMessage> messages,
        bool jsonFormat,
        bool think = false,
        CancellationToken cancellationToken = default)
    {
        var request = new ChatRequest
        {
            Model = ChatModel,
            Messages = messages,
            Stream = false,
            KeepAlive = "30m",
            Format = jsonFormat ? "json" : null,
            Think = think,
            Options = new ChatOptions
            {
                Temperature = jsonFormat ? 0 : 0.2,
                NumCtx = 10000,
                NumPredict = jsonFormat ? 64 : 128,
                RepeatPenalty = 1.1
            }
        };
        var json = JsonSerializer.Serialize(
    request,
    new JsonSerializerOptions(JsonSerializerDefaults.Web));

        Console.WriteLine("OLLAMA REQUEST:");
        Console.WriteLine(json);

        using var response = await _httpClient.PostAsJsonAsync(
            "api/chat",
            request,
             JsonOptions,
            cancellationToken);
        await EnsureSuccessAsync(response, "chat", cancellationToken);

        var result = await response.Content.ReadFromJsonAsync<ChatResponse>(
            cancellationToken: cancellationToken);
        if (string.IsNullOrWhiteSpace(result?.Message?.Content))
        {
            throw new InvalidOperationException("Ollama returned an empty chat response.");
        }

        return new OllamaChatResult(
            result.Message.Content.Trim(),
            result.PromptEvalCount,
            result.EvalCount);
    }

    public async Task<IReadOnlyList<float[]>> EmbedAsync(
        IReadOnlyList<string> input,
        CancellationToken cancellationToken = default)
    {
        if (input.Count == 0)
        {
            return [];
        }

        using var response = await _httpClient.PostAsJsonAsync(
            "api/embed",
            new EmbeddingRequest { Model = EmbeddingModel, Input = input },
            cancellationToken);
        await EnsureSuccessAsync(response, "embedding", cancellationToken);

        var result = await response.Content.ReadFromJsonAsync<EmbeddingResponse>(
            cancellationToken: cancellationToken);
        if (result?.Embeddings is null || result.Embeddings.Count != input.Count ||
            result.Embeddings.Any(embedding => embedding.Length == 0))
        {
            throw new InvalidOperationException("Ollama returned an invalid embedding response.");
        }

        return result.Embeddings;
    }

    private static async Task EnsureSuccessAsync(
        HttpResponseMessage response,
        string operation,
        CancellationToken cancellationToken)
    {
        if (response.IsSuccessStatusCode)
        {
            return;
        }

        var details = await response.Content.ReadAsStringAsync(cancellationToken);
        throw new HttpRequestException(
            $"Ollama {operation} request failed with status {(int)response.StatusCode}: {details}",
            null,
            response.StatusCode);
    }

    private sealed class ChatRequest
    {
        public string Model { get; init; } = string.Empty;

        public IReadOnlyList<OllamaChatMessage> Messages { get; init; } = [];

        public bool Stream { get; init; }

        [JsonPropertyName("keep_alive")]
        public string KeepAlive { get; init; } = "30m";

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public string? Format { get; init; }

        [JsonPropertyName("think")]
        public bool Think { get; init; }

        public ChatOptions Options { get; init; } = new();
    }


    private sealed class ChatOptions
    {
        public double Temperature { get; init; }

        [JsonPropertyName("num_ctx")]
        public int NumCtx { get; init; } = 2048;

        [JsonPropertyName("num_predict")]
        public int NumPredict { get; init; } = 150;

        [JsonPropertyName("repeat_penalty")]
        public double RepeatPenalty { get; init; } = 1.1;
    }

    private sealed class ChatResponse
    {
        public OllamaMessage? Message { get; init; }

        [JsonPropertyName("prompt_eval_count")]
        public int PromptEvalCount { get; init; }

        [JsonPropertyName("eval_count")]
        public int EvalCount { get; init; }
    }

    private sealed class OllamaMessage
    {
        public string? Content { get; init; }
    }

    private sealed class EmbeddingRequest
    {
        public string Model { get; init; } = string.Empty;
        public IReadOnlyList<string> Input { get; init; } = [];
    }

    private sealed class EmbeddingResponse
    {
        [JsonPropertyName("embeddings")]
        public List<float[]>? Embeddings { get; init; }
    }
}
