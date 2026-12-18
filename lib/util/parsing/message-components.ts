import {
    ButtonStyles,
    CheckpointCardColorPalettes,
    CheckpointVersions,
    ComponentTypes,
    MenuActionItemStyles,
} from "../../Constants";

import type * as Types from "../../types/namespaced";

function unfurledMediaItemFromRaw(media: Types.Channels.RawUnfurledMediaItem): Types.Channels.UnfurledMediaItem {
    return {
        attachmentID: media.attachment_id,
        contentScanMetadata: media.content_scan_metadata === undefined ? undefined : { flags: media.content_scan_metadata.flags },
        contentType: media.content_type,
        flags: media.flags,
        height: media.height,
        placeholder: media.placeholder,
        placeholderVersion: media.placeholder_version,
        proxyURL: media.proxy_url,
        url: media.url,
        width: media.width,
    };
}

function unfurledMediaItemToRaw(media: Types.Channels.UnfurledMediaItem): Types.Channels.RawUnfurledMediaItem {
    return {
        attachment_id: media.attachmentID,
        content_scan_metadata: media.contentScanMetadata === undefined ? undefined : { flags: media.contentScanMetadata.flags },
        content_type: media.contentType,
        flags: media.flags,
        height: media.height,
        placeholder: media.placeholder,
        placeholder_version: media.placeholderVersion,
        proxy_url: media.proxyURL,
        url: media.url,
        width: media.width,
    };
}

function checkpointGuildFromRaw(guild?: Types.Channels.RawCheckpointGuild | null): Types.Channels.CheckpointGuild | undefined {
    if (!guild) return undefined;
    return { guildIcon: guild.guild_icon, guildID: guild.guild_id, guildName: guild.guild_name };
}

function checkpointGuildToRaw(guild?: Types.Channels.CheckpointGuild): Types.Channels.RawCheckpointGuild | undefined {
    if (!guild) return undefined;
    return { guild_icon: guild.guildIcon, guild_id: guild.guildID, guild_name: guild.guildName };
}

function checkpointEmojiFromRaw(emoji?: Types.Channels.RawCheckpointEmoji | null): Types.Channels.CheckpointEmoji | undefined {
    if (!emoji) return undefined;
    return { emojiID: emoji.emoji_id, emojiName: emoji.emoji_name };
}

function checkpointEmojiToRaw(emoji?: Types.Channels.CheckpointEmoji): Types.Channels.RawCheckpointEmoji | undefined {
    if (!emoji) return undefined;
    return { emoji_id: emoji.emojiID, emoji_name: emoji.emojiName };
}

function checkpointGameFromRaw(game?: Types.Channels.RawCheckpointGame | null): Types.Channels.CheckpointGame | undefined {
    if (!game) return undefined;
    return { applicationID: game.application_id, applicationImageID: game.application_image_id, applicationName: game.application_name };
}

function checkpointGameToRaw(game?: Types.Channels.CheckpointGame): Types.Channels.RawCheckpointGame | undefined {
    if (!game) return undefined;
    return { application_id: game.applicationID, application_image_id: game.applicationImageID, application_name: game.applicationName };
}

function checkpointDataFromRaw(data: Types.Channels.RawCheckpointData, warn?: WarnFunction): Types.Channels.CheckpointData | null {
    switch (data.version) {
        case CheckpointVersions.V2025: {
            return {
                cardID: data.card_id,
                numEmojisSent: data.num_emojis_sent,
                numMessagesSent: data.num_messages_sent,
                powerLevel: data.power_level,
                powerLevelPercentile: data.power_level_percentile,
                topEmoji: checkpointEmojiFromRaw(data.top_emoji),
                topGame: checkpointGameFromRaw(data.top_game),
                topGuild: checkpointGuildFromRaw(data.top_guild),
                totalVoiceMinutes: data.total_voice_minutes,
                version: data.version,
            };
        }
        case CheckpointVersions.V2026: {
            const stats = data.stats;
            return {
                cardColorPalette: data.card_color_palette ?? CheckpointCardColorPalettes.NONE,
                character: data.character ?? undefined,
                stats: stats ? {
                    numEmojisSent: stats.num_emojis_sent,
                    numMessagesSent: stats.num_messages_sent,
                    powerLevel: stats.power_level,
                    powerLevelPercentile: stats.power_level_percentile,
                    topEmoji: checkpointEmojiFromRaw(stats.top_emoji),
                    topGame: checkpointGameFromRaw(stats.top_game),
                    topGuild: checkpointGuildFromRaw(stats.top_guild),
                    topGuildNumDaysInteracted: stats.top_guild_num_days_interacted,
                    totalDaysPlayed: stats.total_days_played,
                    totalVoiceMinutes: stats.total_voice_minutes,
                } : undefined,
                version: data.version,
            };
        }
        default: {
            warn?.(`Unknown checkpoint card version ${(data as { version: number }).version}, ignoring it.`);
            return null;
        }
    }
}

function checkpointDataToRaw(data: Types.Channels.CheckpointData): Types.Channels.RawCheckpointData {
    switch (data.version) {
        case CheckpointVersions.V2025: {
            return {
                card_id: data.cardID,
                num_emojis_sent: data.numEmojisSent,
                num_messages_sent: data.numMessagesSent,
                power_level: data.powerLevel,
                power_level_percentile: data.powerLevelPercentile,
                top_emoji: checkpointEmojiToRaw(data.topEmoji),
                top_game: checkpointGameToRaw(data.topGame),
                top_guild: checkpointGuildToRaw(data.topGuild),
                total_voice_minutes: data.totalVoiceMinutes,
                version: data.version,
            };
        }
        case CheckpointVersions.V2026: {
            const stats = data.stats;
            return {
                card_color_palette: data.cardColorPalette,
                character: data.character,
                stats: stats ? {
                    num_emojis_sent: stats.numEmojisSent,
                    num_messages_sent: stats.numMessagesSent,
                    power_level: stats.powerLevel,
                    power_level_percentile: stats.powerLevelPercentile,
                    top_emoji: checkpointEmojiToRaw(stats.topEmoji),
                    top_game: checkpointGameToRaw(stats.topGame),
                    top_guild: checkpointGuildToRaw(stats.topGuild),
                    top_guild_num_days_interacted: stats.topGuildNumDaysInteracted,
                    total_days_played: stats.totalDaysPlayed,
                    total_voice_minutes: stats.totalVoiceMinutes,
                } : undefined,
                version: data.version,
            };
        }
    }
}

export type WarnFunction = (message: string) => void;

const FROM_RAW: { [K in ComponentTypes]: (input: Types.Channels.RawMessageComponentTypeMap[K], warn?: WarnFunction) => Types.Channels.MessageComponentTypeMap[K] | null } = {
    [ComponentTypes.ACTION_ROW]: (component, warn) => ({
        components: arrayFromRaw(component.components, warn),
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.BUTTON]: (component) => {
        if (component.style === ButtonStyles.LINK) return component;

        if (component.style === ButtonStyles.PREMIUM) {
            return {
                disabled: component.disabled,
                skuID: component.sku_id,
                style: component.style,
                id: component.id,
                type: component.type,
            };
        }

        return {
            customID: component.custom_id,
            disabled: component.disabled,
            emoji: component.emoji,
            label: component.label,
            style: component.style,
            id: component.id,
            type: component.type,
        };
    },
    [ComponentTypes.STRING_SELECT]: component => ({
        customID: component.custom_id,
        disabled: component.disabled,
        maxValues: component.max_values,
        minValues: component.min_values,
        placeholder: component.placeholder,
        required: component.required,
        id: component.id,
        type: component.type,
        options: component.options,
    }),
    [ComponentTypes.TEXT_INPUT]: component => ({
        customID: component.custom_id,
        label: component.label,
        maxLength: component.max_length,
        minLength: component.min_length,
        placeholder: component.placeholder,
        required: component.required,
        style: component.style,
        id: component.id,
        type: component.type,
        value: component.value,
    }),
    [ComponentTypes.USER_SELECT]: component => ({
        customID: component.custom_id,
        defaultValues: component.default_values,
        disabled: component.disabled,
        maxValues: component.max_values,
        minValues: component.min_values,
        placeholder: component.placeholder,
        required: component.required,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.ROLE_SELECT]: component => ({
        customID: component.custom_id,
        defaultValues: component.default_values,
        disabled: component.disabled,
        maxValues: component.max_values,
        minValues: component.min_values,
        placeholder: component.placeholder,
        required: component.required,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.MENTIONABLE_SELECT]: component => ({
        customID: component.custom_id,
        defaultValues: component.default_values,
        disabled: component.disabled,
        maxValues: component.max_values,
        minValues: component.min_values,
        placeholder: component.placeholder,
        required: component.required,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.CHANNEL_SELECT]: component => ({
        customID: component.custom_id,
        channelTypes: component.channel_types,
        defaultValues: component.default_values,
        disabled: component.disabled,
        maxValues: component.max_values,
        minValues: component.min_values,
        placeholder: component.placeholder,
        required: component.required,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.TEXT_DISPLAY]: component => ({
        content: component.content,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.THUMBNAIL]: component => ({
        description: component.description,
        media: unfurledMediaItemFromRaw(component.media),
        size: component.size,
        spoiler: component.spoiler,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.MEDIA_GALLERY]: component => ({
        items: component.items.map(i => ({
            description: i.description,
            media: unfurledMediaItemFromRaw(i.media),
            spoiler: i.spoiler,
        })),
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.FILE]: component => ({
        file: unfurledMediaItemFromRaw(component.file),
        name: component.name,
        size: component.size,
        spoiler: component.spoiler,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.SEPARATOR]: component => ({
        divider: component.divider,
        spacing: component.spacing,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.CONTENT_INVENTORY_ENTRY]: component => component,
    [ComponentTypes.CONTAINER]: (component, warn) => ({
        accentColor: component.accent_color,
        components: arrayFromRaw(component.components, warn),
        spoiler: component.spoiler,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.SECTION]: (component, warn) => {
        const accessory = fromRaw(component.accessory, warn);
        if (accessory === null) return null;
        return {
            id: component.id,
            type: component.type,
            accessory,
            components: arrayFromRaw(component.components, warn),
        };
    },
    [ComponentTypes.LABEL]: (component, warn) => {
        const child = fromRaw(component.component, warn);
        if (child === null) return null;
        return {
            id: component.id,
            type: component.type,
            label: component.label,
            description: component.description,
            component: child,
        };
    },
    [ComponentTypes.FILE_UPLOAD]: component => ({
        customID: component.custom_id,
        fileTypes: component.file_types,
        id: component.id,
        maxValues: component.max_values,
        minValues: component.min_values,
        required: component.required,
        type: component.type,
    }),
    [ComponentTypes.CHECKPOINT_CARD]: (component, warn) => {
        const checkpointData = checkpointDataFromRaw(component.checkpoint_data, warn);
        if (checkpointData === null) return null;
        return {
            checkpointData,
            id: component.id,
            type: component.type,
        };
    },
    [ComponentTypes.RADIO_GROUP]: component => ({
        customID: component.custom_id,
        required: component.required,
        options: component.options.map(o => ({
            default: o.default,
            description: o.description,
            label: o.label,
            value: o.value,
        })),
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.CHECKBOX]: component => ({
        customID: component.custom_id,
        default: component.default,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.CHECKBOX_GROUP]: component => ({
        customID: component.custom_id,
        maxValues: component.max_values,
        minValues: component.min_values,
        options: component.options.map(o => ({
            default: o.default,
            description: o.description,
            label: o.label,
            value: o.value,
        })),
        required: component.required,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.COLLAPSIBLE]: (component, warn) => ({
        items: component.items.map(i => ({
            components: arrayFromRaw(i.components, warn),
            description: i.description,
            expanded: i.expanded,
            label: i.label,
        })),
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.OVERFLOW_MENU]: (component, warn) => ({
        groups: component.groups.map(g => ({
            components: arrayFromRaw(g.components, warn),
            label: g.label,
        })),
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.MENU_ACTION_ITEM]: (component) => {
        if (component.style === MenuActionItemStyles.LINK) return component;

        return {
            customID: component.custom_id,
            description: component.description,
            disabled: component.disabled,
            emoji: component.emoji,
            label: component.label,
            style: component.style,
            id: component.id,
            type: component.type,
        };
    },
    [ComponentTypes.COLOR_PICKER]: component => ({
        customID: component.custom_id,
        default: component.default,
        required: component.required,
        id: component.id,
        type: component.type,
    }),
};

export function fromRaw<T extends Types.Channels.RawComponent>(component: T, warn?: WarnFunction): Types.Channels.ToComponentFromRaw<T> | null {
    const func = FROM_RAW[component.type] as never as ((input: T, warn?: WarnFunction) => Types.Channels.ToComponentFromRaw<T> | null) | undefined;
    if (func === undefined) {
        warn?.(`Unknown component type ${component.type as number}, ignoring it.`);
        return null;
    }
    return func(component, warn);
}

export function arrayFromRaw<T extends Types.Channels.RawComponent>(components: Array<T>, warn?: WarnFunction): Array<Types.Channels.ToComponentFromRaw<T>> {
    return components.map(c => fromRaw(c, warn)).filter((c): c is Types.Channels.ToComponentFromRaw<T> => c !== null);
}

const TO_RAW: { [K in ComponentTypes]: (input: Types.Channels.MessageComponentTypeMap[K]) => Types.Channels.RawMessageComponentTypeMap[K] } = {
    [ComponentTypes.ACTION_ROW]: component => ({
        id: component.id,
        type: component.type,
        components: component.components.map(c => toRaw(c) as never),
    }),
    [ComponentTypes.BUTTON]: (component) => {
        if (component.style === ButtonStyles.LINK) return component;

        if (component.style === ButtonStyles.PREMIUM) {
            return {
                disabled: component.disabled,
                sku_id: component.skuID,
                style: component.style,
                id: component.id,
                type: component.type,
            };
        }

        return {
            custom_id: component.customID,
            disabled: component.disabled,
            emoji: component.emoji,
            label: component.label,
            style: component.style,
            id: component.id,
            type: component.type,
        };
    },
    [ComponentTypes.STRING_SELECT]: component => ({
        custom_id: component.customID,
        disabled: component.disabled,
        max_values: component.maxValues,
        min_values: component.minValues,
        placeholder: component.placeholder,
        required: component.required,
        options: component.options,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.TEXT_INPUT]: component => ({
        custom_id: component.customID,
        label: component.label,
        max_length: component.maxLength,
        min_length: component.minLength,
        placeholder: component.placeholder,
        required: component.required,
        style: component.style,
        id: component.id,
        type: component.type,
        value: component.value,
    }),
    [ComponentTypes.USER_SELECT]: component => ({
        custom_id: component.customID,
        default_values: component.defaultValues,
        disabled: component.disabled,
        max_values: component.maxValues,
        min_values: component.minValues,
        placeholder: component.placeholder,
        required: component.required,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.ROLE_SELECT]: component => ({
        custom_id: component.customID,
        default_values: component.defaultValues,
        disabled: component.disabled,
        max_values: component.maxValues,
        min_values: component.minValues,
        placeholder: component.placeholder,
        required: component.required,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.MENTIONABLE_SELECT]: component => ({
        custom_id: component.customID,
        default_values: component.defaultValues,
        disabled: component.disabled,
        max_values: component.maxValues,
        min_values: component.minValues,
        placeholder: component.placeholder,
        required: component.required,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.CHANNEL_SELECT]: component => ({
        channel_types: component.channelTypes,
        custom_id: component.customID,
        default_values: component.defaultValues,
        disabled: component.disabled,
        max_values: component.maxValues,
        min_values: component.minValues,
        placeholder: component.placeholder,
        required: component.required,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.TEXT_DISPLAY]: component => ({
        content: component.content,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.THUMBNAIL]: component => ({
        description: component.description,
        media: unfurledMediaItemToRaw(component.media),
        size: component.size,
        spoiler: component.spoiler,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.MEDIA_GALLERY]: component => ({
        items: component.items.map(i => ({
            description: i.description,
            media: unfurledMediaItemToRaw(i.media),
            spoiler: i.spoiler,
        })),
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.FILE]: component => ({
        file: unfurledMediaItemToRaw(component.file),
        name: component.name,
        size: component.size,
        spoiler: component.spoiler,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.SEPARATOR]: component => ({
        divider: component.divider,
        spacing: component.spacing,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.CONTENT_INVENTORY_ENTRY]: component => component,
    [ComponentTypes.CONTAINER]: component => ({
        accent_color: component.accentColor,
        components: component.components.map(c => toRaw(c)),
        spoiler: component.spoiler,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.SECTION]: component => ({
        id: component.id,
        type: component.type,
        accessory: toRaw(component.accessory),
        components: component.components.map(c => toRaw(c)),
    }),
    [ComponentTypes.LABEL]: component => ({
        id: component.id,
        type: component.type,
        label: component.label,
        description: component.description,
        component: toRaw(component.component),
    }),
    [ComponentTypes.FILE_UPLOAD]: component => ({
        custom_id: component.customID,
        file_types: component.fileTypes,
        id: component.id,
        max_values: component.maxValues,
        min_values: component.minValues,
        required: component.required,
        type: component.type,
    }),
    [ComponentTypes.CHECKPOINT_CARD]: component => ({
        checkpoint_data: checkpointDataToRaw(component.checkpointData),
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.RADIO_GROUP]: component => ({
        custom_id: component.customID,
        required: component.required,
        options: component.options.map(o => ({
            default: o.default,
            description: o.description,
            label: o.label,
            value: o.value,
        })),
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.CHECKBOX]: component => ({
        custom_id: component.customID,
        default: component.default,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.CHECKBOX_GROUP]: component => ({
        custom_id: component.customID,
        max_values: component.maxValues,
        min_values: component.minValues,
        options: component.options.map(o => ({
            default: o.default,
            description: o.description,
            label: o.label,
            value: o.value,
        })),
        required: component.required,
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.COLLAPSIBLE]: component => ({
        items: component.items.map(i => ({
            components: i.components.map(c => toRaw(c)),
            description: i.description,
            expanded: i.expanded,
            label: i.label,
        })),
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.OVERFLOW_MENU]: component => ({
        groups: component.groups.map(g => ({
            components: g.components.map(c => toRaw(c)),
            label: g.label,
        })),
        id: component.id,
        type: component.type,
    }),
    [ComponentTypes.MENU_ACTION_ITEM]: (component) => {
        if (component.style === MenuActionItemStyles.LINK) return component;

        return {
            custom_id: component.customID,
            description: component.description,
            disabled: component.disabled,
            emoji: component.emoji,
            label: component.label,
            style: component.style,
            id: component.id,
            type: component.type,
        };
    },
    [ComponentTypes.COLOR_PICKER]: component => ({
        custom_id: component.customID,
        default: component.default,
        required: component.required,
        id: component.id,
        type: component.type,
    }),
};

export function toRaw<T extends Types.Channels.Component>(component: T): Types.Channels.ToRawFromComponent<T> {
    return TO_RAW[component.type](component as never) as never;
}
