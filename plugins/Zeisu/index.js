
import { storage } from "@vendetta/plugin";
import Settings from "./setting";

const { patcher, metro } = vendetta;

const MessageActions = metro.findByProps("sendMessage");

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

storage.enabled ??= true;
storage.autoHash ??= true;
storage.autoMentions ??= true;
storage.randomEmotes ??= true;
storage.emoteChance ??= 30;
storage.targetUserIds ??= [];

let unpatch = null;

function getRandomEmote() {
    if (!storage.randomEmotes) return "";

    const chance = Math.max(
        0,
        Math.min(100, Number(storage.emoteChance) || 0)
    );

    if (Math.random() * 100 >= chance) return "";

    return EMOTES[Math.floor(Math.random() * EMOTES.length)];
}

function handleSendMessage(args) {
    if (!storage.enabled) return;

    const message = args?.[1];

    if (!message || typeof message.content !== "string") return;

    let content = message.content;

    // Auto Mentions
    if (storage.autoMentions) {
        const mentions = [...content.matchAll(/<@!?(\d+)>/g)];

        if (mentions.length > 0) {
            storage.targetUserIds = [
                ...new Set(mentions.map(match => match[1]))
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

    // Auto Hash
    if (storage.autoHash) {
        content = content.replace(/^#+\s*/, "").trim();
        content = `# ${content}`;
    }

    // Random Emotes
    const emote = getRandomEmote();

    if (emote) {
        content = `${content} ${emote}`.trim();
    }

    message.content = content;
}

export default {
    onLoad() {
        if (!MessageActions?.sendMessage) {
            console.error("[ZeisuHotTyping] sendMessage not found");
            return;
        }

        if (unpatch) unpatch();

        unpatch = patcher.before(
            "sendMessage",
            MessageActions,
            handleSendMessage
        );
    },

    onUnload() {
        if (typeof unpatch === "function") {
            unpatch();
            unpatch = null;
        }
    },

    settings: Settings
};
