
import { React } from "@vendetta/metro/common";
import { storage } from "@vendetta/plugin";
import { findByProps } from "@vendetta/metro";
import { showToast } from "@vendetta/ui/toasts";
import { useProxy } from "@vendetta/storage";
import { getAssetIDByName } from "@vendetta/ui/assets";

const { ScrollView } = findByProps("ScrollView");

const {
    TableRowGroup,
    TableRow,
    TableSwitchRow,
    Stack,
    TextInput
} = findByProps(
    "TableSwitchRow",
    "TableRowGroup",
    "Stack",
    "TableRow",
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

    const [, forceUpdate] = React.useReducer(
        (value: number) => value + 1,
        0
    );

    const [chanceInput, setChanceInput] = React.useState(
        String(storage.emoteChance)
    );

    function saveSetting(key: string, value: any) {
        storage[key] = value;
        forceUpdate();

        showToast(
            "Settings saved",
            getAssetIDByName("Check")
        );
    }

    function saveChance() {
        const parsed = Number(chanceInput);

        if (chanceInput.trim() === "" || Number.isNaN(parsed)) {
            showToast(
                "Please enter a number from 0 to 100",
                getAssetIDByName("Warning")
            );
            return;
        }

        const chance = Math.max(0, Math.min(100, parsed));

        setChanceInput(String(chance));
        saveSetting("emoteChance", chance);
    }

    return (
        <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 10 }}
        >
            <Stack spacing={8}>
                <TableRowGroup title="ZeisuHotTyping">
                    <TableSwitchRow
                        label="Enable Zeisu"
                        subLabel="Enable or disable the plugin"
                        value={storage.enabled}
                        onValueChange={(value: boolean) =>
                            saveSetting("enabled", value)
                        }
                    />

                    <TableSwitchRow
                        label="Auto Hash"
                        subLabel="Automatically add # before messages"
                        value={storage.autoHash}
                        onValueChange={(value: boolean) =>
                            saveSetting("autoHash", value)
                        }
                    />

                    <TableSwitchRow
                        label="Auto Mentions"
                        subLabel="Remember manually mentioned users and append them to later messages"
                        value={storage.autoMentions}
                        onValueChange={(value: boolean) =>
                            saveSetting("autoMentions", value)
                        }
                    />

                    <TableSwitchRow
                        label="Random Emotes"
                        subLabel="Add a random emote to messages"
                        value={storage.randomEmotes}
                        onValueChange={(value: boolean) =>
                            saveSetting("randomEmotes", value)
                        }
                    />
                </TableRowGroup>

                <TableRowGroup title="Emote Settings">
                    <TableRow
                        label="Emote Chance"
                        subLabel={`Probability: ${storage.emoteChance}%`}
                    >
                        <TextInput
                            value={chanceInput}
                            placeholder="30"
                            keyboardType="numeric"
                            onChangeText={(value: string) =>
                                setChanceInput(value)
                            }
                            onSubmitEditing={saveChance}
                        />
                    </TableRow>

                    <TableRow
                        label="Save Emote Chance"
                        subLabel="Apply the probability entered above"
                        onPress={saveChance}
                    />
                </TableRowGroup>

                <TableRowGroup title="Mention Information">
                    <TableRow
                        label="Saved Users"
                        subLabel={`${(storage.targetUserIds || []).length} user(s) remembered`}
                    />

                    <TableRow
                        label="Clear Saved Users"
                        subLabel="Remove all remembered mention targets"
                        onPress={() => {
                            storage.targetUserIds = [];
                            forceUpdate();

                            showToast(
                                "Saved users cleared",
                                getAssetIDByName("Check")
                            );
                        }}
                    />
                </TableRowGroup>
            </Stack>
        </ScrollView>
    );
}
