/** @module GuildChannel */
import { ChannelFlags } from "../Constants";
import { UncachedError } from "../util/Errors";

import Channel from "./Channel";

import type AnnouncementChannel from "./AnnouncementChannel";
import type CategoryChannel from "./CategoryChannel";
import type ForumChannel from "./ForumChannel";
import type Guild from "./Guild";
import type MediaChannel from "./MediaChannel";
import type Permission from "./Permission";
import type TextChannel from "./TextChannel";
import type Client from "../Client";
import type { ChannelTypeMap } from "../Constants";
import type * as Types from "../types/namespaced";

/** Represents a guild channel. */
export default class GuildChannel extends Channel {
    private _cachedGuild?: Guild;
    private _cachedParent?: TextChannel | AnnouncementChannel | ForumChannel | MediaChannel | CategoryChannel | null;
    /** The id of the guild this channel is in. */
    guildID: string;
    /** The name of this channel. */
    name: string;
    /** The ID of the parent of this channel, if applicable. */
    parentID: string | null;
    declare type: Types.Channels.GuildChannels;
    constructor(data: Types.Channels.RawGuildChannel, client: Client) {
        super(data, client);
        this.guildID = data.guild_id;
        this.name = data.name;
        this.parentID = data.parent_id;
    }

    /** The guild associated with this channel. This will throw an error if the guild is not cached. */
    get guild(): Guild {
        this._cachedGuild ??= this.client.guilds.get(this.guildID);
        if (!this._cachedGuild) {
            if (this.client.options.restMode) {
                throw new UncachedError(`${this.constructor.name}#guild is not present when rest mode is enabled.`);
            }

            if (!this.client.shards.connected) {
                throw new UncachedError(`${this.constructor.name}#guild is not present without a gateway connection.`);
            }

            throw new UncachedError(`${this.constructor.name}#guild is not present.`);
        }

        return this._cachedGuild;
    }

    /** If this channel's metadata has been obfuscated because the client can't view it. Requires the {@link Constants~GatewayCapabilities.CHANNEL_OBFUSCATION | CHANNEL_OBFUSCATION } capability. */
    get isObfuscated(): boolean {
        return (this.flags & ChannelFlags.CHANNEL_OBFUSCATED) === ChannelFlags.CHANNEL_OBFUSCATED;
    }

    /**
     * The parent of this channel, if applicable.
     *
     * If the channel is an {@link AnnouncementThread}, {@link PublicThread}, or {@link PrivateThread}, this will be a {@link TextChannel}, {@link AnnouncementChannel}, {@link ForumChannel}, or {@link MediaChannel}.
     *
     * If the channel is a {@link TextChannel}, {@link VoiceChannel}, {@link AnnouncementChannel}, {@link ForumChannel}, or {@link MediaChannel}, this will be a {@link CategoryChannel}.
     * @returns If undefined, no attempt was made to resolve the parent channel. If null, the parent channel was attempted to be resolved but was not found in the client's cache.
     */
    get parent(): TextChannel | AnnouncementChannel | ForumChannel | MediaChannel | CategoryChannel | null | undefined {
        if (this.parentID !== null) {
            if (this._cachedParent !== null) {
                if (this._cachedParent) return this._cachedParent;
                this._cachedParent = this.client.getChannel<TextChannel | AnnouncementChannel | ForumChannel | MediaChannel | CategoryChannel>(this.parentID);
                this._cachedParent ??= null;
                return this._cachedParent;
            }

            return null;
        }

        return undefined;
    }

    protected override update(data: Partial<Types.Channels.RawGuildChannel>): void {
        super.update(data);
        if (data.guild_id !== undefined) {
            this.guildID = data.guild_id;
        }
        if (data.name !== undefined) {
            this.name = data.name;
        }
        if (data.parent_id !== undefined) {
            this.parentID = data.parent_id;
        }
    }

    /**
     * Edit this channel.
     * @param options The options for editing the channel.
     */
    async edit(options: Types.Channels.EditChannelOptionsMap[this["type"]]): Promise<this> {
        // edit is called down the chain
        return this.client.rest.channels.edit<ChannelTypeMap[this["type"]]>(this.id, options) as unknown as Promise<this>;
    }

    /**
     * Get the computed permissions of a member in this channel, including their roles and member-specific overwrites. Requires the `VIEW_CHANNEL` permission, and `CONNECT` for voice and stage channels.
     * @param userID The ID of the member.
     * @param options The options for getting the permissions.
     */
    async getMemberPermissions(userID: string, options?: Types.Channels.GetChannelPermissionsOptions): Promise<Permission> {
        return this.client.rest.channels.getMemberPermissions(this.id, userID, options);
    }

    /**
     * Get the permissions granted by a role together with `@everyone` in this channel, applying their overwrites. Requires the `VIEW_CHANNEL` permission, and `CONNECT` for voice and stage channels.
     * @param roleID The ID of the role.
     * @param options The options for getting the permissions.
     */
    async getRolePermissions(roleID: string, options?: Types.Channels.GetChannelPermissionsOptions): Promise<Permission> {
        return this.client.rest.channels.getRolePermissions(this.id, roleID, options);
    }

    override toJSON(): Types.JSON.JSONGuildChannel {
        return {
            ...super.toJSON(),
            guildID: this.guildID,
            name: this.name,
            parentID: this.parentID,
            type: this.type,
        };
    }
}
