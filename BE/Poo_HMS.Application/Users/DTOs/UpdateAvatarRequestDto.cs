using Microsoft.AspNetCore.Http;

namespace Poo_HMS.Application.Users.DTOs;

public class UpdateAvatarRequestDto
{
    public IFormFile? Image { get; set; }
}
