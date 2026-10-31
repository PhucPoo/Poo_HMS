using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    // =========================
    // User & Account
    // =========================
    public DbSet<User> Users { get; set; }
    public DbSet<Role> Roles { get; set; }
    public DbSet<OTPVerification> OTPVerifications { get; set; }

    // =========================
    // Health
    // =========================
    public DbSet<HealthProfile> HealthProfiles { get; set; }
    public DbSet<HealthRecord> HealthRecords { get; set; }
    public DbSet<ProgressTracking> ProgressTrackings { get; set; }
    public DbSet<WaterLog> WaterLogs { get; set; }

    // =========================
    // Allergy & Disease
    // =========================
    public DbSet<Allergy> Allergies { get; set; }
    public DbSet<UserAllergy> UserAllergies { get; set; }
    public DbSet<Disease> Diseases { get; set; }
    public DbSet<UserDisease> UserDiseases { get; set; }

    // =========================
    // Goal
    // =========================
    public DbSet<Goal> Goals { get; set; }
    public DbSet<UserGoal> UserGoals { get; set; }

    // =========================
    // Food & Nutrition
    // =========================
    public DbSet<Food> Foods { get; set; }
    public DbSet<FoodCategory> FoodCategories { get; set; }
    public DbSet<Ingredient> Ingredients { get; set; }
    public DbSet<FoodIngredient> FoodIngredients { get; set; }
    public DbSet<FavoriteFood> FavoriteFoods { get; set; }

    // =========================
    // Meal Plan
    // =========================
    public DbSet<MealPlan> MealPlans { get; set; }
    public DbSet<MealPlanDetail> MealPlanDetails { get; set; }

    // =========================
    // Exercise & Workout
    // =========================
    public DbSet<Exercise> Exercises { get; set; }
    public DbSet<Workout> Workouts { get; set; }
    public DbSet<WorkoutDetail> WorkoutDetails { get; set; }

    // =========================
    // Recommendation & Notification
    // =========================
    public DbSet<Recommendation> Recommendations { get; set; }
    public DbSet<Notification> Notifications { get; set; }

    // =========================
    // Restaurant
    // =========================
    public DbSet<Review> Reviews { get; set; }

    // =========================
    // Social / Community
    // =========================
    public DbSet<Post> Posts { get; set; }
    public DbSet<Comment> Comments { get; set; }
    public DbSet<Like> Likes { get; set; }
    public DbSet<Report> Reports { get; set; }

    // =========================
    // Badge & Challenge
    // =========================
    public DbSet<UserPoint> UserPoints { get; set; }

    // =========================
    // AI Knowledge
    // =========================
    public DbSet<AiKnowledgeMessage> AiKnowledgeMessages { get; set; }


    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(
            typeof(AppDbContext).Assembly
        );
    }
}