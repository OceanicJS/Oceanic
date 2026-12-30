/** @module OAuthGuild */
import * as Routes from "../util/Routes";

import Base from "./Base";
import Permission from "./Permission";

import type Guild from "./Guild";
import type Client from "../Client";
import type { GuildFeature, ImageFormat } from "../Constants";
import type * as Types from "../types/namespaced";

/** Represents a guild retrieved via oauth. */
export default class OAuthGuild extends Base {
    private _cachedCompleteGuild?: Guild;
    /** The approximate number of members in this guild (if retrieved with counts). */
    approximateMemberCount?: number;
    /** The approximate number of non-offline members in this guild (if retrieved with counts). */
    approximatePresenceCount?: number;
    /** The hash of this guild's banner. */
    banner: string | null;
    /** The [features](https://discord.com/developers/docs/resources/guild#guild-object-guild-features) this guild has. */
    features: Array<GuildFeature>;
    /** The icon hash of this guild. */
    icon: string | null;
    /** The name of this guild. */
    name: string;
    /** If the user is the owner of this guild. */
    owner: boolean;
    /** The permissions of the user in this guild. */
    permissions: Permission;
    constructor(data: Types.Guilds.RawOAuthGuild, client: Client) {
        super(data.id, client);
        this.approximateMemberCount = data.approximate_member_count;
        this.approximatePresenceCount = data.approximate_presence_count;
        this.banner = data.banner;
        this.features = data.features;
        this.name = data.name;
        this.icon = data.icon;
        this.owner = data.owner;
        this.permissions = new Permission(data.permissions);
    }

    /** The complete guild this OAuthGuild represents, if cached. */
    get completeGuild(): Guild | undefined {
        return this._cachedCompleteGuild ??= this.client.guilds.get(this.id);
    }

    /**
     * The url of this guild's banner.
     * @param format The format the url should be.
     * @param size The dimensions of the image.
     * @param animated If the image should be animated, if possible. Only applies to `webp` and `avif`.
     */
    bannerURL(format?: ImageFormat, size?: number, animated?: boolean): string | null {
        return this.banner === null ? null : this.client.util.formatImage(Routes.BANNER(this.id, this.banner), format, size, animated);
    }

    /**
     * The url of this guild's icon.
     * @param format The format the url should be.
     * @param size The dimensions of the image.
     * @param animated If the image should be animated, if possible. Only applies to `webp` and `avif`.
     */
    iconURL(format?: ImageFormat, size?: number, animated?: boolean): string | null {
        return this.icon === null ? null : this.client.util.formatImage(Routes.GUILD_ICON(this.id, this.icon), format, size, animated);
    }

    override toJSON(): Types.JSON.JSONOAuthGuild {
        return {
            ...super.toJSON(),
            approximateMemberCount: this.approximateMemberCount,
            approximatePresenceCount: this.approximatePresenceCount,
            banner: this.banner,
            features: this.features,
            icon: this.icon,
            name: this.name,
            owner: this.owner,
            permissions: this.permissions.toJSON(),
        };
    }
}
