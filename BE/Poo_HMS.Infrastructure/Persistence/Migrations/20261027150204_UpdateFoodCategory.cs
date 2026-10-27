using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Poo_HMS.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class UpdateFoodCategory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2026, 10, 27, 15, 2, 3, 419, DateTimeKind.Utc).AddTicks(4245));

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2026, 10, 27, 15, 2, 3, 419, DateTimeKind.Utc).AddTicks(4249));

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserID",
                keyValue: 1,
                columns: new[] { "CreatedAt", "PasswordHash" },
                values: new object[] { new DateTime(2026, 10, 27, 15, 2, 3, 421, DateTimeKind.Utc).AddTicks(323), "$2a$11$5WXDQoCDxlQ51zy15PBf9..vrfaCMa93rsVfEffgkSn/6Z0BcFoTq" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2026, 10, 27, 14, 7, 15, 689, DateTimeKind.Utc).AddTicks(8695));

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2026, 10, 27, 14, 7, 15, 689, DateTimeKind.Utc).AddTicks(8699));

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserID",
                keyValue: 1,
                columns: new[] { "CreatedAt", "PasswordHash" },
                values: new object[] { new DateTime(2026, 10, 27, 14, 7, 15, 691, DateTimeKind.Utc).AddTicks(5074), "$2a$11$VWnYc/B1X5NPaWItXUcldOQ/nV3jYby6PVch.eabrlJwDp4lsKQii" });
        }
    }
}
