using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Poo_HMS.Infrastructure.Persistence.Migrations
{
    public partial class AddDietaryProfilePreferences : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AvoidedIngredients",
                table: "HealthProfiles",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DietaryConditions",
                table: "HealthProfiles",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(name: "AvoidedIngredients", table: "HealthProfiles");
            migrationBuilder.DropColumn(name: "DietaryConditions", table: "HealthProfiles");
        }
    }
}
