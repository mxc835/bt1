const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

function generateSessionId() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let id = "";
    for (let i = 0; i < 6; i++) {
        id += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return id;
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName("sessionannounce")
        .setDescription("Announce a session, create an event, and log it to the database.")
        .addUserOption(option =>
            option
                .setName("host")
                .setDescription("The host of the session")
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName("date")
                .setDescription("The date/time of the session (text)")
                .setRequired(true)
        ),
    async execute(interaction, db, client) {
        const host = interaction.options.getUser("host");
        const dateText = interaction.options.getString("date");
        const sessionId = generateSessionId();

        try {
            await db.execute(
                "INSERT INTO sessions (session_id, host_id, date_text) VALUES (?, ?, ?)",
                [sessionId, host.id, dateText]
            );

            const now = new Date();
            const start = new Date(now.getTime() + 10 * 60 * 1000);
            const end = new Date(start.getTime() + 60 * 60 * 1000);

            let event = null;
            try {
                event = await interaction.guild.scheduledEvents.create({
                    name: `Session ${sessionId}`,
                    scheduledStartTime: start.toISOString(),
                    scheduledEndTime: end.toISOString(),
                    privacyLevel: 2,
                    entityType: 3,
                    description: `Host: ${host.tag}\nDate: ${dateText}`
                });
            } catch (e) {
                console.warn("Failed to create scheduled event (permissions?):", e);
            }

            const embed = new EmbedBuilder()
                .setTitle(" Session Announcement")
                .setColor(0x00aeff)
                .addFields(
                    { name: "Session ID", value: sessionId, inline: true },
                    { name: "Host", value: `<@${host.id}>`, inline: true },
                    { name: "Date", value: dateText, inline: false }
                )
                .setFooter({ text: `Announced by ${interaction.user.tag}` })
                .setTimestamp();

            await interaction.reply({
                content: event ? `Session event created: ${event.url}` : "Session announced.",
                embeds: [embed]
            });
        } catch (err) {
            console.error(err);
            await interaction.reply({
                content: "❌ Failed to log session or create event.",
                ephemeral: true
            });
        }
    }
};
