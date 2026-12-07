using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using Poo_HMS.API.Hubs;
using Poo_HMS.Application.Admin.Interfaces;
using Poo_HMS.Application.Admin.Services;
using Poo_HMS.Application.Authentication.Interfaces;
using Poo_HMS.Application.Authentication.Services;
using Poo_HMS.Application.Chat.Interfaces;
using Poo_HMS.Application.Chat.Services;
using Poo_HMS.Application.Common.Image;
using Poo_HMS.Application.Community.Interfaces;
using Poo_HMS.Application.Community.Services;
using Poo_HMS.Application.Exercises.Interfaces;
using Poo_HMS.Application.Exercises.Services;
using Poo_HMS.Application.Foods.Interfaces;
using Poo_HMS.Application.Foods.Services;
using Poo_HMS.Application.Goals.Interfaces;
using Poo_HMS.Application.Goals.Services;
using Poo_HMS.Application.HealthProfiles.Interfaces;
using Poo_HMS.Application.HealthProfiles.Services;
using Poo_HMS.Application.HealthRecords.Interfaces;
using Poo_HMS.Application.HealthRecords.Services;
using Poo_HMS.Application.MealPlans.Interfaces;
using Poo_HMS.Application.MealPlans.Services;
using Poo_HMS.Application.Notifications.Interfaces;
using Poo_HMS.Application.Notifications.Services;
using Poo_HMS.Application.Nutrition.Interfaces;
using Poo_HMS.Application.Nutrition.Services;
using Poo_HMS.Application.Users.Interfaces;
using Poo_HMS.Application.Users.Services;
using Poo_HMS.Infrastructure.Email;
using Poo_HMS.Infrastructure.ExternalServices;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;
using Poo_HMS.Infrastructure.Repositories.Repository;
using System.Text;

var builder = WebApplication.CreateBuilder(args);
var webRootPath = Path.Combine(builder.Environment.ContentRootPath, "wwwroot");
Directory.CreateDirectory(webRootPath);


builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddSignalR();

builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddScoped<IAiChatService, AiChatService>();
builder.Services.AddScoped<IAiChatConversationService, AiChatConversationService>();
builder.Services.AddScoped<IAiChatSuggestionService, AiChatSuggestionService>();
builder.Services.AddHttpClient<IOllamaClient, OllamaClient>(client =>
    client.Timeout = TimeSpan.FromMinutes(3));
builder.Services.AddScoped<IKnowledgeRepository, KnowledgeRepository>();
builder.Services.AddScoped<IAiChatConversationRepository, AiChatConversationRepository>();
builder.Services.AddScoped<ICommunityService, CommunityService>();
builder.Services.AddSingleton<IImageService>(
    new FileImageService(webRootPath));

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IWorkoutRepository, WorkoutRepository>();
builder.Services.AddScoped<IMealPlanRepository, MealPlanRepository>();
builder.Services.AddScoped<IMealPlanDetailRepository, MealPlanDetailRepository>();
builder.Services.AddScoped<IProgressRepository, ProgressRepository>();
builder.Services.AddScoped<IHealthProfileRepository, HealthProfileRepository>();
builder.Services.AddScoped<INotificationRepository, NotificationRepository>();
builder.Services.AddScoped<IHealthRecordRepository, HealthRecordRepository>();
builder.Services.AddScoped<IFoodRepository, FoodRepository>();
builder.Services.AddScoped<IGoalRepository, GoalRepository>();
builder.Services.AddScoped<IExerciseRepository, ExerciseRepository>();


builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IAdminUserService, AdminUserService>();
builder.Services.AddScoped<IFoodService, FoodService>();
builder.Services.AddScoped<IFavoritePreferenceService, FavoritePreferenceService>();
builder.Services.AddScoped<IAdminFoodService, AdminFoodService>();
builder.Services.AddScoped<IAdminDashboardService, AdminDashboardService>();
builder.Services.AddScoped<IAdminMealPlanService, AdminMealPlanService>();
builder.Services.AddScoped<IHealthProfileService, HealthProfileService>();
builder.Services.AddScoped<IAdminHealthConditionService, AdminHealthConditionService>();
builder.Services.AddScoped<IHealthRecordService, HealthRecordService>();
builder.Services.AddScoped<INutritionService, NutritionService>();
builder.Services.AddScoped<IExerciseService, ExerciseService>();
builder.Services.AddScoped<IMealPlanService, MealPlanService>();
builder.Services.AddScoped<INotificationService, NotificationService>();
builder.Services.AddScoped<IGoalService, GoalService>();
builder.Services.AddScoped<INutritionRecommendationService, NutritionRecommendationService>();


var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Jwt:Key is not configured.");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"];
                if (!string.IsNullOrEmpty(accessToken) &&
                    context.HttpContext.Request.Path.StartsWithSegments("/hubs/community"))
                {
                    context.Token = accessToken;
                }

                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddControllers();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHttpClient();
var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowFrontend");
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(webRootPath),
    OnPrepareResponse = context =>
    {
        if (context.Context.Response.ContentType?.StartsWith("image/", StringComparison.OrdinalIgnoreCase) == true)
        {
            context.Context.Response.Headers.CacheControl = "private, max-age=3600";
        }
    }
});

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHub<CommunityHub>("/hubs/community");

app.Run();
