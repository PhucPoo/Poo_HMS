using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Poo_HMS.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class SeedAdmin : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2026, 9, 23, 14, 37, 58, 506, DateTimeKind.Utc).AddTicks(5222));

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2026, 9, 23, 14, 37, 58, 506, DateTimeKind.Utc).AddTicks(5225));

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "UserID", "Avatar", "CreatedAt", "Email", "FullName", "IsEmailVerified", "PasswordHash", "Phone", "RoleID", "Status", "UpdatedAt" },
                values: new object[] { 1, null, new DateTime(2026, 9, 23, 14, 37, 58, 508, DateTimeKind.Utc).AddTicks(7615), "admin@gmail.com", "Administrator", true, "$2a$11$EjCGUZvX11otYAGMIX5z6e1utChBwv//s0J8hmt42oPXjPs4zuvqK", null, 2, "Active", null });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "UserID",
                keyValue: 1);

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2026, 9, 23, 14, 27, 50, 148, DateTimeKind.Utc).AddTicks(7222));

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2026, 9, 23, 14, 27, 50, 148, DateTimeKind.Utc).AddTicks(7225));
        }
    }
}
