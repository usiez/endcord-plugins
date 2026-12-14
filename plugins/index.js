
(() => {
    const { patcher, metro, plugin, storage } = vendetta;
    const { React, ReactNative } = metro.common;

    const { View, Text, Switch } = ReactNative;
    const { useProxy } = storage;

    const defaults = {
        enabled: true,
        autoHash: true,
        autoMentions: true,
        randomEmotes: true,
        emoteChance: 30,
        emotes: [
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
        ]
    };

    const settings = plugin.storage;

    for (const [key, value] of Object.entries(defaults)) {
        if (settings[key] === undefined)
            settings[key] = value;
    }

    let targetUserIds = [];
    let unpatch;

    const MessageActions = metro.findByProps("sendMessage");

    function getRandomEmote() {
        if (Math.random() >= settings.emoteChance / 100)
            return "";

        const list = settings.emotes;
        return list[Math.floor(Math.random() * list.length)] || "";
    }

    function processMessage(args) {
        if (!settings.enabled) return;

        const message = args?.[1];
        if (!message?.content) return;

        let content = message.content;

        // AUTO MENTIONS
        if (settings.autoMentions) {
            const mentions = [
                ...content.matchAll(/<@!?(\d+)>/g)
            ];

            if (mentions.length) {
                targetUserIds = [
                    ...new Set(mentions.map(m => m[1]))
                ];

                content = content
                    .replace(/<@!?\d+>/g, "")
                    .replace(/\s+/g, " ")
                    .trim();
            }

            if (targetUserIds.length) {
                content = (
                    content + " " +
                    targetUserIds.map(id => `<@${id}>`).join(" ")
                ).trim();
            }
        }

        // AUTO HASH
        if (settings.autoHash) {
            content = content.replace(/^#\s*/g, "").trim();
            content = "# " + content;
        }

        // RANDOM EMOTES
        if (settings.randomEmotes) {
            const emote = getRandomEmote();
            if (emote) content += " " + emote;
        }

        message.content = content;
    }

    function Toggle({ label, value, onChange }) {
        return React.createElement(
            View,
            {
                style: {
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingVertical: 12
                }
            },
            React.createElement(
                Text,
                { style: { color: "white", fontSize: 15 } },
                label
            ),
            React.createElement(Switch, {
                value,
                onValueChange: onChange
            })
        );
    }

    function Settings() {
        const config = useProxy(settings);

        return React.createElement(
            View,
            { style: { padding: 16 } },

            React.createElement(Text, {
                style: {
                    color: "white",
                    fontSize: 21,
                    fontWeight: "bold",
                    marginBottom: 12
                }
            }, "Zeisu Settings"),

            ...[
                ["Enable Zeisu", "enabled"],
                ["Auto Hash", "autoHash"],
                ["Auto Mentions", "autoMentions"],
                ["Random Emotes", "randomEmotes"]
            ].map(([label, key]) =>
                React.createElement(Toggle, {
                    key,
                    label,
                    value: config[key],
                    onChange: value => config[key] = value
                })
            ),

            React.createElement(Text, {
                style: {
                    color: "white",
                    marginTop: 18,
                    marginBottom: 8
                }
            }, `Emote Chance: ${config.emoteChance}%`),

            React.createElement(ReactNative.Slider || View, {
                minimumValue: 0,
                maximumValue: 100,
                step: 5,
                value: config.emoteChance,
                onValueChange: value => config.emoteChance = value
            })
        );
    }

    return {
        onLoad() {
            if (!MessageActions?.sendMessage) {
                console.error("[Zeisu] sendMessage unavailable");
                return;
            }

            unpatch = patcher.before(
                "sendMessage",
                MessageActions,
                processMessage
            );

            console.log("[Zeisu] Loaded");
        },

        onUnload() {
            if (typeof unpatch === "function") {
                unpatch();
                unpatch = null;
            }
        },

        settings: React.createElement(Settings)
    };
})();
