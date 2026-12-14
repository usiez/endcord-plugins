
(() => {
    const { patcher, metro } = vendetta;

    const MessageActions = metro.findByProps("sendMessage");
    if (!MessageActions?.sendMessage) return;

    const EMOTES = [
        "🤪",
        "=))=))=))",
        "😝",
        "🤪🫵",
        "🤣🤣",
        "=)))))=))))=))))=))))",
        "😂👈",
        ":))",
        "=)))=)))=)))",
        "=)))",
        "🤣👌",
        "=))=))"
    ];

    let targetUserIds = [];

    function getRandomEmote() {
        if (Math.random() >= 0.3) return "";

        return EMOTES[Math.floor(Math.random() * EMOTES.length)];
    }

    patcher.before("sendMessage", MessageActions, (args) => {
        const message = args?.[1];

        if (!message?.content) return;

        let content = message.content;

        // AUTO MENTION
        const mentions = [...content.matchAll(/<@!?(\d+)>/g)];

        if (mentions.length > 0) {
            targetUserIds = [
                ...new Set(mentions.map(match => match[1]))
            ];

            content = content
                .replace(/<@!?\d+>/g, "")
                .replace(/\s+/g, " ")
                .trim();
        }

        if (targetUserIds.length > 0) {
            const targets = targetUserIds
                .map(id => `<@${id}>`)
                .join(" ");

            content = `${content} ${targets}`.trim();
        }

        // AUTO HASH
        content = content
            .replace(/^#\s*/g, "")
            .trim();

        content = "# " + content;

        // RANDOM EMOTES
        const emote = getRandomEmote();

        if (emote) {
            content += " " + emote;
        }

        message.content = content;
    });
})();
