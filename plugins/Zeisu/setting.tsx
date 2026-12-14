
import { React } from "@vendetta/metro/common";
import { storage } from "@vendetta/plugin";
import { findByProps } from "@vendetta/metro";
import { showToast } from "@vendetta/ui/toasts";
import { useProxy } from "@vendetta/storage";
import { getAssetIDByName } from "@vendetta/ui/assets";

const {
    ScrollView
} = findByProps("ScrollView");

const {
    TableRowGroup,
    TableSwitchRow,
    TableRow,
    Stack,
    TextInput
} = findByProps(
    "TableSwitchRow",
    "TableRowGroup",
    "TableRow",
    "Stack",
    "TextInput"
);

storage.enabled ??= true;
storage.autoHash ??= true;
storage.autoMentions ??= true;
storage.randomEmotes ??= true;
storage.emoteChance ??= 30;
storage.targetUserIds ??= [];

export default function Settings() {
    useProxy(storage);

    const [, forceUpdate] = React.useReducer(x => x + 1, 0);

    const updateSetting = (key: string, value: any) => {
        storage[key] = value;
        forceUpdate();

        showToast(
            "Settings saved",
            getAssetIDByName("Check")
        );
    };

    return (
        <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 10 }}
        >
            <Stack spacing={8}>
                <TableRowGroup title="ZeisuHotTyping">
                    <TableSwitchRow
                        label="Enable Zeisu"
                        subLabel="Enable or disable the entire plugin"
                        value={storage.enabled}
                        onValueChange={(value: boolean) =>
                            updateSetting("enabled", value)
                        }
                    />

                    <TableSwitchRow
                        label="Auto Hash"
                        subLabel="Automatically add # before messages"
                        value={storage.autoHash}
                        onValueChange={(value: boolean) =>
                            updateSetting("autoHash", value)
                        }
                    />

                    <TableSwitchRow
                        label="Auto Mentions"
                        subLabel="Remember mentioned users and append them to later messages"
                        value={storage.autoMentions}
                        onValueChange={(value: boolean) =>
                            updateSetting("autoMentions", value)
                        }
                    />

                    <TableSwitchRow
                        label="Random Emotes"
                        subLabel="Randomly add an emote to your messages"
                        value={storage.randomEmotes}
                        onValueChange={(value: boolean) =>
                            updateSetting("randomEmotes", value)
                        }
                    />
                </TableRowGroup>

                <TableRowGroup title="Emote Settings">
                    <TableRow
                        label="Emote Chance"
                        subLabel={`Current chance: ${storage.emoteChance}%`}
                    >
                        <TextInput
                            value={String(storage.emoteChance)}
                            placeholder="30"
                            keyboardType="numeric"
                            onChangeText={(value: string) => {
                                const number = Number(value);

                                if (value === "") {
                                    updateSetting("emoteChance", 0);
                                    return;
                                }

                                if (!Number.isNaN(number)) {
                                    updateSetting(
                                        "emoteChance",
                                        Math.max(0, Math.min(100, number))
                                    );
                                }
                            }}
                        />
                    </TableRow>
                </TableRowGroup>

                <TableRowGroup title="Information">
                    <TableRow
                        label="Saved Mention Targets"
                        subLabel={`${(storage.targetUserIds || []).length} user(s) remembered`}
                    />
                </TableRowGroup>
            </Stack>
        </ScrollView>
    );
}
