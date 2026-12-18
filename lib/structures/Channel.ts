/** @module Channel */
import { ChannelTypes } from "../Constants";

import Base from "./Base";

import type Client from "../Client";
import type * as Types from "../types/namespaced";

/** Represents a channel. */
export default class Channel extends Base {
    /** The {@link Constants~ChannelFlags | flags } of this channel. */
    flags: number;
    /** The [type](https://discord.com/developers/docs/resources/channel#channel-object-channel-types) of this channel. */
    type: ChannelTypes;
    constructor(data: Types.Channels.RawChannel, client: Client) {
        super(data.id, client);
        this.flags = data.flags ?? 0;
        this.type = data.type;
    }

    static from<T extends Types.Channels.AnyChannel = Types.Channels.AnyChannel>(data: Types.Channels.RawChannel, client: Client): T {
        switch (data.type) {
            case ChannelTypes.GUILD_TEXT: {
                return new TextChannel(data as Types.Channels.RawTextChannel, client) as T;
            }
            case ChannelTypes.DM: {
                return new PrivateChannel(data as Types.Channels.RawPrivateChannel, client) as T;
            }
            case ChannelTypes.GUILD_VOICE: {
                return new VoiceChannel(data as Types.Channels.RawVoiceChannel, client) as T;
            }
            case ChannelTypes.GROUP_DM: {
                return new GroupChannel(data as Types.Channels.RawGroupChannel, client) as T;
            }
            case ChannelTypes.GUILD_CATEGORY: {
                return new CategoryChannel(data as Types.Channels.RawCategoryChannel, client) as T;
            }
            case ChannelTypes.GUILD_ANNOUNCEMENT: {
                return new AnnouncementChannel(data as Types.Channels.RawAnnouncementChannel, client) as T;
            }
            case ChannelTypes.ANNOUNCEMENT_THREAD: {
                return new AnnouncementThreadChannel(data as Types.Channels.RawAnnouncementThreadChannel, client) as T;
            }
            case ChannelTypes.PUBLIC_THREAD: {
                return new PublicThreadChannel(data as Types.Channels.RawPublicThreadChannel, client) as T;
            }
            case ChannelTypes.PRIVATE_THREAD: {
                return new PrivateThreadChannel(data as Types.Channels.RawPrivateThreadChannel, client) as T;
            }
            case ChannelTypes.GUILD_STAGE_VOICE: {
                return new StageChannel(data as Types.Channels.RawStageChannel, client) as T;
            }
            case ChannelTypes.GUILD_FORUM: {
                return new ForumChannel(data as Types.Channels.RawForumChannel, client) as T;
            }
            case ChannelTypes.GUILD_MEDIA: {
                return new MediaChannel(data as Types.Channels.RawMediaChannel, client) as T;
            }
            case ChannelTypes.GUILD_SERVER_HUB: {
                return new ServerHubChannel(data as Types.Channels.RawServerHubChannel, client) as T;
            }
            default: {
                const guildChannel = "guild_id" in data && !!data.guild_id;
                // known types without their own class are expected here, only warn for ones we don't know about at all
                if ((ChannelTypes[data.type] as string | undefined) === undefined) {
                    client.emit("warn", `Unknown channel type ${data.type as number}, falling back to ${guildChannel ? "GuildChannel" : "Channel"}.`);
                }
                // so guild channels without their own class still have their guild, name, etc
                if (guildChannel) {
                    return new GuildChannel(data as Types.Channels.RawGuildChannel, client) as never;
                }
                return new Channel(data, client) as T;
            }
        }
    }

    /** A string that will mention this channel. */
    get mention(): string {
        return `<#${this.id}>`;
    }

    protected override update(data: Partial<Types.Channels.RawChannel>): void {
        if (data.flags !== undefined) {
            this.flags = data.flags;
        }
    }

    /**
     * Close a direct message, leave a group channel, or delete a guild channel.
     */
    async delete(): Promise<void> {
        await this.client.rest.channels.delete(this.id);
    }

    override toJSON(): Types.JSON.JSONChannel {
        return {
            ...super.toJSON(),
            flags: this.flags,
            type: this.type,
        };
    }
}

// Yes this sucks, but it works. That's the important part. Circular imports are hell.
/* eslint-disable @typescript-eslint/no-require-imports */

const TextChannel = (require("./TextChannel") as typeof import("./TextChannel")).default;
const PrivateChannel = (require("./PrivateChannel") as typeof import("./PrivateChannel")).default;
const VoiceChannel = (require("./VoiceChannel") as typeof import("./VoiceChannel")).default;
const CategoryChannel = (require("./CategoryChannel") as typeof import("./CategoryChannel")).default;
const GroupChannel = (require("./GroupChannel") as typeof import("./GroupChannel")).default;
const AnnouncementChannel = (require("./AnnouncementChannel") as typeof import("./AnnouncementChannel")).default;
const PublicThreadChannel = (require("./PublicThreadChannel") as typeof import("./PublicThreadChannel")).default;
const PrivateThreadChannel = (require("./PrivateThreadChannel") as typeof import("./PrivateThreadChannel")).default;
const AnnouncementThreadChannel = (require("./AnnouncementThreadChannel") as typeof import("./AnnouncementThreadChannel")).default;
const StageChannel = (require("./StageChannel") as typeof import("./StageChannel")).default;
const ForumChannel = (require("./ForumChannel") as typeof import("./ForumChannel")).default;
const MediaChannel = (require("./MediaChannel") as typeof import("./MediaChannel")).default;
const ServerHubChannel = (require("./ServerHubChannel") as typeof import("./ServerHubChannel")).default;
const GuildChannel = (require("./GuildChannel") as typeof import("./GuildChannel")).default;
