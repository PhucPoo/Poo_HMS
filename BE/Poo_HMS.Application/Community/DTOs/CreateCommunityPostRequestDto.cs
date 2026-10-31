using Microsoft.AspNetCore.Http;

namespace Poo_HMS.Application.Community.DTOs;

public sealed class CreateCommunityPostRequestDto
{
    public string? Content { get; set; }
    public IFormFile? Image { get; set; }
}
