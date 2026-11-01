using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Poo_HMS.Infrastructure.Persistence;

#nullable disable

namespace Poo_HMS.Infrastructure.Persistence.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261101235000_AddUserAvatarData")]
public partial class AddUserAvatarData : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<byte[]>(
            name: "AvatarData",
            table: "Users",
            type: "varbinary(max)",
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "AvatarContentType",
            table: "Users",
            type: "nvarchar(100)",
            maxLength: 100,
            nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "AvatarData", table: "Users");
        migrationBuilder.DropColumn(name: "AvatarContentType", table: "Users");
    }
}
