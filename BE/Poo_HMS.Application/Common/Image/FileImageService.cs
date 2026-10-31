using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;

namespace Poo_HMS.Application.Common.Image
{
    public class FileImageService : IImageService
    {
        private readonly string _wwwrootPath;

        public FileImageService(string wwwrootPath)
        {
            _wwwrootPath = wwwrootPath ?? throw new ArgumentNullException(nameof(wwwrootPath));
        }

        public async Task<string> SaveImageAsync(
            IFormFile file,
            string folderRelativePath,
            string? fileExtension = null)
        {
            if (file == null || file.Length == 0) throw new ArgumentException("File is empty", nameof(file));

            var folder = Path.Combine(_wwwrootPath, folderRelativePath.TrimStart('/','\\'));
            Directory.CreateDirectory(folder);

            var extension = string.IsNullOrWhiteSpace(fileExtension)
                ? Path.GetExtension(file.FileName)
                : fileExtension;
            var fileName = Guid.NewGuid().ToString("N") + extension;
            var fullPath = Path.Combine(folder, fileName);

            await using var stream = new FileStream(fullPath, FileMode.Create);
            await file.CopyToAsync(stream);

            var relative = Path.Combine(folderRelativePath.TrimEnd('/','\\'), fileName).Replace('\\','/');
            return relative;
        }

        public Task<bool> DeleteImageAsync(string relativePath)
        {
            try
            {
                var full = Path.Combine(_wwwrootPath, relativePath.TrimStart('/','\\'));
                if (File.Exists(full)) File.Delete(full);
                return Task.FromResult(true);
            }
            catch
            {
                return Task.FromResult(false);
            }
        }
    }
}
