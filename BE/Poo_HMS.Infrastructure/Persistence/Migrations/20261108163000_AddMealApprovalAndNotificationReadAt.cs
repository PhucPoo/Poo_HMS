using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Poo_HMS.Infrastructure.Persistence;

#nullable disable

namespace Poo_HMS.Infrastructure.Persistence.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261108163000_AddMealApprovalAndNotificationReadAt")]
public partial class AddMealApprovalAndNotificationReadAt : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "Status",
            table: "MealPlans",
            type: "nvarchar(20)",
            maxLength: 20,
            nullable: false,
            defaultValue: "Pending");

        migrationBuilder.Sql("UPDATE [MealPlans] SET [Status] = N'Active';");

        migrationBuilder.AddColumn<string>(
            name: "RejectionReason",
            table: "MealPlans",
            type: "nvarchar(1000)",
            maxLength: 1000,
            nullable: true);

        migrationBuilder.AddColumn<DateTime>(
            name: "ReadAt",
            table: "Notifications",
            type: "datetime2",
            nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "Status", table: "MealPlans");
        migrationBuilder.DropColumn(name: "RejectionReason", table: "MealPlans");
        migrationBuilder.DropColumn(name: "ReadAt", table: "Notifications");
    }
}
