using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Poo_HMS.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddUserGoalTargetWeight : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "TargetWeightKg",
                table: "UserGoals",
                type: "decimal(5,2)",
                precision: 5,
                scale: 2,
                nullable: true);

            migrationBuilder.Sql(
                """
                IF NOT EXISTS (SELECT 1 FROM [Goals] WHERE [GoalName] = N'Giảm cân')
                    INSERT INTO [Goals] ([GoalName], [Description], [CreatedAt])
                    VALUES (N'Giảm cân', N'Điều chỉnh bữa ăn theo mục tiêu giảm cân an toàn.', GETDATE());

                IF NOT EXISTS (SELECT 1 FROM [Goals] WHERE [GoalName] = N'Duy trì cân nặng')
                    INSERT INTO [Goals] ([GoalName], [Description], [CreatedAt])
                    VALUES (N'Duy trì cân nặng', N'Duy trì cân nặng với chế độ ăn cân bằng.', GETDATE());

                IF NOT EXISTS (SELECT 1 FROM [Goals] WHERE [GoalName] = N'Tăng cơ')
                    INSERT INTO [Goals] ([GoalName], [Description], [CreatedAt])
                    VALUES (N'Tăng cơ', N'Hỗ trợ tăng cơ với chế độ ăn phù hợp và đủ protein.', GETDATE());
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "TargetWeightKg",
                table: "UserGoals");
        }
    }
}
