using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Like : BaseEntity
{
    public int LikeID { get; set; }
    public int PostID { get; set; }
    public int UserID { get; set; }
    public string Reaction { get; set; } = "like";

    // Navigation
    public Post Post { get; set; } = null!;
    public User User { get; set; } = null!;
}
