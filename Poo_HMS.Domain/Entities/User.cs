using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class User : AuditableEntity
{
    public int UserID { get; set; }
    public string FullName { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string PasswordHash { get; set; } = null!;
    public string? Phone { get; set; }
    public string? Avatar { get; set; }
    public int RoleID { get; set; }
    public string Status { get; set; } = "Active";
    public bool IsEmailVerified { get; set; }

    // Navigation
    public Role Role { get; set; } = null!;
    public HealthProfile? HealthProfile { get; set; }
    public UserPoint? UserPoint { get; set; }

    public ICollection<OTPVerification> OTPVerifications { get; set; } = new List<OTPVerification>();
    public ICollection<ProgressTracking> ProgressTrackings { get; set; } = new List<ProgressTracking>();
    public ICollection<UserGoal> UserGoals { get; set; } = new List<UserGoal>();
    public ICollection<UserDisease> UserDiseases { get; set; } = new List<UserDisease>();
    public ICollection<UserAllergy> UserAllergies { get; set; } = new List<UserAllergy>();
    public ICollection<MealPlan> MealPlans { get; set; } = new List<MealPlan>();
    public ICollection<Workout> Workouts { get; set; } = new List<Workout>();
    public ICollection<FavoriteFood> FavoriteFoods { get; set; } = new List<FavoriteFood>();
    public ICollection<Review> Reviews { get; set; } = new List<Review>();
    public ICollection<Report> Reports { get; set; } = new List<Report>();
    public ICollection<WaterLog> WaterLogs { get; set; } = new List<WaterLog>();
    public ICollection<UserChallenge> UserChallenges { get; set; } = new List<UserChallenge>();
    public ICollection<UserBadge> UserBadges { get; set; } = new List<UserBadge>();
    public ICollection<EventRSVP> EventRSVPs { get; set; } = new List<EventRSVP>();
    public ICollection<Post> Posts { get; set; } = new List<Post>();
    public ICollection<Comment> Comments { get; set; } = new List<Comment>();
    public ICollection<Like> Likes { get; set; } = new List<Like>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
    public ICollection<Recommendation> Recommendations { get; set; } = new List<Recommendation>();
    public ICollection<HealthRecord> HealthRecords { get; set; } = new List<HealthRecord>();

}
