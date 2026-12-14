import { findByProps } from "@vendetta/metro";
import { storage } from "@vendetta/plugin";
import { before } from "@vendetta/patcher";
import Settings from "./setting";

const MessageActions = findByProps("sendMessage");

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

const defaults = {
    autoHash: true,
    autoMentions: true,
    randomEmotes: true,
    emoteChance: 30,
    targetUserIds: []
};

for (const [key, value] of Object.entries(defaults)) {
    if (storage[key] === undefined) {
        storage[key] = value;
    }
}

let unpatch = null;

function getRandomEmote() {
    if (!storage.randomEmotes) return "";

    const chance = Math.max(
        0,
        Math.min(100, Number(storage.emoteChance) || 0)
    );

    if (Math.random() * 100 >= chance) return "";

    return EMOTES[
        Math.floor(Math.random() * EMOTES.length)
    ];
}

function handleSendMessage(args) {
    const message = args?.[1];

    if (!message || typeof message.content !== "string") return;

    let content = message.content;

    // AUTO MENTIONS
    if (storage.autoMentions) {
        const mentions = [
            ...content.matchAll(/<@!?(\d+)>/g)
        ];

        if (mentions.length > 0) {
            storage.targetUserIds = [
                ...new Set(
                    mentions.map(match => match[1])
                )
            ];

            content = content
                .replace(/<@!?\d+>/g, "")
                .replace(/\s+/g, " ")
                .trim();
        }

        const ids = storage.targetUserIds || [];

        if (ids.length > 0) {
            const targets = ids
                .map(id => `<@${id}>`)
                .join(" ");

            content = `${content} ${targets}`.trim();
        }
    }

    // AUTO HASH
    if (storage.autoHash) {
        content = content
            .replace(/^#+\s*/, "")
            .trim();

        content = `# ${content}`;
    }

    // RANDOM EMOTES
    const emote = getRandomEmote();

    if (emote) {
        content = `${content} ${emote}`.trim();
    }

    message.content = content;
}

export default {
    onLoad() {
        if (!MessageActions?.sendMessage) {
            console.error(
                "[ZeisuHotTyping] Cannot find sendMessage"
            );
            return;
        }

        if (unpatch) {
            unpatch();
            unpatch = null;
        }

        unpatch = before(
            "sendMessage",
            MessageActions,
            handleSendMessage
        );
    },

    onUnload() {
        if (unpatch) {
            unpatch();
            unpatch = null;
        }
    },

    settings: Settings
};
