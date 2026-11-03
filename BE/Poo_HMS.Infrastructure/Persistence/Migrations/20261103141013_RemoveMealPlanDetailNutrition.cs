using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Poo_HMS.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class RemoveMealPlanDetailNutrition : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Calories",
                table: "MealPlanDetails");

            migrationBuilder.DropColumn(
                name: "Protein",
                table: "MealPlanDetails");

            migrationBuilder.DropColumn(
                name: "Carb",
                table: "MealPlanDetails");

            migrationBuilder.DropColumn(
                name: "Fat",
                table: "MealPlanDetails");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "Calories",
                table: "MealPlanDetails",
                type: "decimal(7,2)",
                precision: 7,
                scale: 2,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "Protein",
                table: "MealPlanDetails",
                type: "decimal(6,2)",
                precision: 6,
                scale: 2,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "Carb",
                table: "MealPlanDetails",
                type: "decimal(6,2)",
                precision: 6,
                scale: 2,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "Fat",
                table: "MealPlanDetails",
                type: "decimal(6,2)",
                precision: 6,
                scale: 2,
                nullable: true);
        }
    }
}
