const { SlashCommandBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("strike")
        .setDescription("Issue a strike to a user.")
        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("The user to strike")
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName("reason")
                .setDescription("Reason for the strike")
                .setRequired(true)
        ),
    async execute(interaction, db) {
        const target = interaction.options.getUser("user");
        const reason = interaction.options.getString("reason");
        const staff = interaction.user;

        try {
            await db.execute(
                "INSERT INTO strikes (user_id, staff_id, reason) VALUES (?, ?, ?)",
                [target.id, staff.id, reason]
            );

            await interaction.reply({
                content: `✅ Strike issued to ${target.tag} for: **${reason}**`,
                ephemeral: true
            });
        } catch (err) {
            console.error(err);
            await interaction.reply({
                content: "❌ Failed to log strike in the database.",
                ephemeral: true
            });
        }
    }
};
