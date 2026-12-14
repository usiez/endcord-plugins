
(() => {
    const { patcher, metro, plugin, storage } = vendetta;
    const React = metro.common.React;
    const RN = metro.common.ReactNative;

    const defaults = {
        enabled: true,
        autoHash: true,
        autoMentions: true,
        randomEmotes: true,
        emoteChance: 30
    };

    const saved = plugin.storage;

    for (const [key, value] of Object.entries(defaults)) {
        if (saved[key] === undefined) saved[key] = value;
    }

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
    let unpatch = null;

    function Settings() {
        const s = storage.useProxy(saved);

        const row = (label, key) =>
            React.createElement(
                RN.View,
                {
                    style: {
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingVertical: 14,
                        paddingHorizontal: 16
                    }
                },
                React.createElement(
                    RN.Text,
                    { style: { color: "white", fontSize: 16 } },
                    label
                ),
                React.createElement(RN.Switch, {
                    value: !!s[key],
                    onValueChange: value => {
                        s[key] = value;
                    }
                })
            );

        return React.createElement(
            RN.ScrollView,
            { style: { paddingVertical: 8 } },
            row("Enable Zeisu", "enabled"),
            row("Auto Hash", "autoHash"),
            row("Auto Mentions", "autoMentions"),
            row("Random Emotes", "randomEmotes"),
            React.createElement(
                RN.View,
                { style: { padding: 16 } },
                React.createElement(
                    RN.Text,
                    { style: { color: "white", fontSize: 16, marginBottom: 10 } },
                    "Emote Chance: " + s.emoteChance + "%"
                ),
                React.createElement(RN.Slider, {
                    minimumValue: 0,
                    maximumValue: 100,
                    step: 5,
                    value: s.emoteChance,
                    onValueChange: value => {
                        s.emoteChance = value;
                    }
                })
            )
        );
    }

    function onLoad() {
        const MessageActions = metro.findByProps("sendMessage");
        if (!MessageActions?.sendMessage) return;

        unpatch = patcher.before(
            "sendMessage",
            MessageActions,
            args => {
                const message = args?.[1];
                if (!message?.content || !saved.enabled) return;

                let content = message.content;

                // AUTO MENTIONS
                if (saved.autoMentions) {
                    const mentions = [...content.matchAll(/<@!?(\d+)>/g)];

                    if (mentions.length) {
                        targetUserIds = [
                            ...new Set(mentions.map(match => match[1]))
                        ];

                        content = content
                            .replace(/<@!?\d+>/g, "")
                            .replace(/\s+/g, " ")
                            .trim();
                    }

                    if (targetUserIds.length) {
                        const targets = targetUserIds
                            .map(id => `<@${id}>`)
                            .join(" ");

                        content = `${content} ${targets}`.trim();
                    }
                }

                // AUTO HASH
                if (saved.autoHash) {
                    content = content.replace(/^#\s*/g, "").trim();
                    content = "# " + content;
                }

                // RANDOM EMOTES
                if (
                    saved.randomEmotes &&
                    Math.random() * 100 < saved.emoteChance
                ) {
                    const emote = EMOTES[
                        Math.floor(Math.random() * EMOTES.length)
                    ];

                    content += " " + emote;
                }

                message.content = content;
            }
        );
    }

    function onUnload() {
        if (unpatch) {
            unpatch();
            unpatch = null;
        }
    }

    return {
        onLoad,
        onUnload,
        settings: React.createElement(Settings)
    };
})();
