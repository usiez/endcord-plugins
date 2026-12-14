
import { findByProps } from "@vendetta/metro";
import { before } from "@vendetta/patcher";
import { storage } from "@vendetta/plugin";
import Settings from "./setting";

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
    targetUserIds: [] as string[]
};

for (const [key, value] of Object.entries(defaults)) {
    if (storage[key] === undefined) {
        storage[key] = value;
    }
}

let unpatch: (() => void) | undefined;

function handleSendMessage(args: any[]) {
    const message = args?.[1];

    if (!message || typeof message.content !== "string") return;

    let content: string = message.content;

    // Auto Mentions
    if (storage.autoMentions) {
        const mentions = [...content.matchAll(/<@!?(\d+)>/g)];

        if (mentions.length) {
            storage.targetUserIds = [
                ...new Set(mentions.map(match => match[1]))
            ];

            content = content
                .replace(/<@!?\d+>/g, "")
                .replace(/\s+/g, " ")
                .trim();
        }

        const ids: string[] = storage.targetUserIds || [];

        if (ids.length) {
            const targets = ids.map(id => `<@${id}>`).join(" ");
            content = `${content} ${targets}`.trim();
        }
    }

    // Auto Hash
    if (storage.autoHash) {
        content = content.replace(/^#+\s*/, "").trim();
        content = `# ${content}`;
    }

    // Random Emotes
    if (storage.randomEmotes) {
        const chance = Math.max(
            0,
            Math.min(100, Number(storage.emoteChance) || 0)
        );

        if (Math.random() * 100 < chance) {
            const emote = EMOTES[
                Math.floor(Math.random() * EMOTES.length)
            ];

            content = `${content} ${emote}`.trim();
        }
    }

    message.content = content;
}

export default {
    onLoad() {
        const MessageActions = findByProps("sendMessage");

        if (!MessageActions?.sendMessage) {
            console.error("[ZeisuHotTyping] sendMessage not found");
            return;
        }

        unpatch?.();

        unpatch = before(
            "sendMessage",
            MessageActions,
            handleSendMessage
        );
    },

    onUnload() {
        unpatch?.();
        unpatch = undefined;
    },

    settings: Settings
};
