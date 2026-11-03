using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Poo_HMS.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddKnowledgeEmbeddingColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2026, 11, 3, 8, 50, 38, 108, DateTimeKind.Utc).AddTicks(3305));

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2026, 11, 3, 8, 50, 38, 108, DateTimeKind.Utc).AddTicks(3309));

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserID",
                keyValue: 1,
                columns: new[] { "CreatedAt", "PasswordHash" },
                values: new object[] { new DateTime(2026, 11, 3, 8, 50, 38, 109, DateTimeKind.Utc).AddTicks(3155), "$2a$11$ZYbXOAbgQF.BzZleB5vLy.BddgAFhtMMlp5v..1805FmIUjBRMXSW" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2026, 11, 1, 15, 40, 40, 223, DateTimeKind.Utc).AddTicks(9987));

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2026, 11, 1, 15, 40, 40, 223, DateTimeKind.Utc).AddTicks(9992));

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserID",
                keyValue: 1,
                columns: new[] { "CreatedAt", "PasswordHash" },
                values: new object[] { new DateTime(2026, 11, 1, 15, 40, 40, 227, DateTimeKind.Utc).AddTicks(5081), "$2a$11$FsuV6tNsvfKLVIjHpAb2vOq6gP20KuDr40FUwCfuhKIEisi1pwtzu" });
        }
    }
}
