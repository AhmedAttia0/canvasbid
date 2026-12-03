using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace canvasBid.Migrations
{
    /// <inheritdoc />
    public partial class RemoveTagsArtworkId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Tags_Artwork_ArtworkId",
                table: "Tags");

            migrationBuilder.DropIndex(
                name: "IX_Tags_ArtworkId",
                table: "Tags");

            migrationBuilder.DropColumn(
                name: "ArtworkId",
                table: "Tags");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "ArtworkId",
                table: "Tags",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_Tags_ArtworkId",
                table: "Tags",
                column: "ArtworkId");

            migrationBuilder.AddForeignKey(
                name: "FK_Tags_Artwork_ArtworkId",
                table: "Tags",
                column: "ArtworkId",
                principalTable: "Artwork",
                principalColumn: "artworkId",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
