import { React, ReactNative as RN } from "@vendetta/metro/common";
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

storage.autoHash ??= true;
storage.autoMentions ??= true;
storage.randomEmotes ??= true;
storage.emoteChance ??= 30;
storage.targetUserIds ??= [];

export default function Settings() {
    useProxy(storage);

    const [, forceUpdate] = React.useReducer(
        x => x + 1,
        0
    );

    const [chanceInput, setChanceInput] = React.useState(
        String(storage.emoteChance)
    );

    const update = (key: string, value: any) => {
        storage[key] = value;
        forceUpdate();
    };

    const saveChance = () => {
        const value = Number(chanceInput);

        if (
            chanceInput.trim() === "" ||
            !Number.isFinite(value)
        ) {
            showToast(
                "Invalid chance",
                getAssetIDByName("Warning")
            );
            return;
        }

        const chance = Math.max(
            0,
            Math.min(100, value)
        );

        storage.emoteChance = chance;
        setChanceInput(String(chance));
        forceUpdate();

        showToast(
            "Emote chance saved",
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
                        label="Auto Hash"
                        subLabel="Automatically add # before messages"
                        value={storage.autoHash}
                        onValueChange={(value: boolean) => {
                            update("autoHash", value);
                        }}
                    />

                    <TableSwitchRow
                        label="Auto Mentions"
                        subLabel="Remember manually mentioned users and append them to later messages"
                        value={storage.autoMentions}
                        onValueChange={(value: boolean) => {
                            update("autoMentions", value);
                        }}
                    />

                    <TableSwitchRow
                        label="Random Emotes"
                        subLabel="Randomly add an emote to your messages"
                        value={storage.randomEmotes}
                        onValueChange={(value: boolean) => {
                            update("randomEmotes", value);
                        }}
                    />
                </TableRowGroup>

                <TableRowGroup title="Emote Settings">
                    <Stack spacing={4} style={{ padding: 10 }}>
                        <TextInput
                            placeholder="30"
                            value={chanceInput}
                            onChange={(value: string) => {
                                setChanceInput(value);
                            }}
                            keyboardType="numeric"
                            returnKeyType="done"
                            onSubmitEditing={saveChance}
                        />
                    </Stack>

                    <TableRow
                        label="Save Emote Chance"
                        subLabel={`Current chance: ${storage.emoteChance}%`}
                        trailing={<TableRow.Arrow />}
                        onPress={saveChance}
                    />
                </TableRowGroup>

                <TableRowGroup title="Mention Settings">
                    <TableRow
                        label="Saved Users"
                        subLabel={`${storage.targetUserIds.length} user(s) remembered`}
                    />

                    <TableRow
                        label="Clear Saved Users"
                        subLabel="Remove all remembered mention targets"
                        trailing={<TableRow.Arrow />}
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

                <TableRowGroup title="About">
                    <TableRow
                        label="ZeisuHotTyping"
                        subLabel="Created by zeisu"
                    />
                </TableRowGroup>

            </Stack>
        </ScrollView>
    );
}
