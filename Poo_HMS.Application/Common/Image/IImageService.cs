using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;

namespace Poo_HMS.Application.Common.Image
{
    public interface IImageService
    {
        Task<string> SaveImageAsync(IFormFile file, string folderRelativePath);
        Task<bool> DeleteImageAsync(string relativePath);
    }
}
