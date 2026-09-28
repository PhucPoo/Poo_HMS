using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Resource : BaseEntity
{
    public int ResourceID { get; set; }
    public string ResourceName { get; set; } = null!;
    public string? Description { get; set; }
    public string ResourceType { get; set; } = null!;
    public string FileUrl { get; set; } = null!;
    public string? ThumbnailUrl { get; set; }
    public int DownloadCount { get; set; } = 0;
    public bool IsActive { get; set; } = true;
}
