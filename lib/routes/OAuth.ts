/** @module REST/OAuth */
import OAuthHelper from "../rest/OAuthHelper";
import ExtendedUser from "../structures/ExtendedUser";
import Integration from "../structures/Integration";
import Member from "../structures/Member";
import OAuthApplication from "../structures/OAuthApplication";
import OAuthGuild from "../structures/OAuthGuild";
import PartialApplication from "../structures/PartialApplication";
import Webhook from "../structures/Webhook";
import QueryBuilder from "../util/QueryBuilder";
import * as Routes from "../util/Routes";

import type RESTManager from "../rest/RESTManager";
import type Entitlement from "../structures/Entitlement";
import type TestEntitlement from "../structures/TestEntitlement";
import type * as Types from "../types/namespaced";

/** Various methods for interacting with oauth. Located at {@link Client#rest | Client#rest}{@link RESTManager#oauth | .oauth}. */
export default class OAuth {
    private _manager: RESTManager;
    constructor(manager: RESTManager) {
        this._manager = manager;
    }

    /**
     * Get an access token for the application owner. If the application is owned by a team, this is restricted to `identify` & `applications.commands.update`.
     * @param options The options to for the client credentials grant.
     * @caching This method **does not** cache its result.
     * @see [Client Credentials Grant](https://discord.com/developers/docs/topics/oauth2#client-credentials-grant-client-credentials-token-request-example)
     */
    async clientCredentialsGrant(options: Types.OAuth.ClientCredentialsTokenOptions): Promise<Types.OAuth.ClientCredentialsTokenResponse> {
        options = this._manager.client.util._freeze(options);
        const form = new FormData();
        form.append("grant_type", "client_credentials");
        form.append("scope", options.scopes.join(" "));
        return this._manager.request<Types.OAuth.RawClientCredentialsTokenResponse>({
            method: "POST",
            path: Routes.OAUTH_TOKEN,
            form,
            auth: (options.clientID ?? this._manager.client["_application"]) && options.clientSecret ? `Basic ${Buffer.from(`${options.clientID ?? this._manager.client["_application"]!.id}:${options.clientSecret}`).toString("base64")}` : true,
        }).then(data => ({
            accessToken: data.access_token,
            expiresIn: data.expires_in,
            scopes: data.scope.split(" "),
            tokenType: data.token_type,
            webhook: data.webhook ? new Webhook(data.webhook, this._manager.client) : null,
        }));
    }

    /**
     * Delete the authenticated user's role connection object for an application. This requires the `role_connections.write` scope.
     * @param applicationID The ID of the application.
     * @caching This method **does not** cache its result.
     * @see [Delete Current User Application Role Connection](https://discord.com/developers/docs/resources/user#delete-current-user-application-role-connection)
     */
    async deleteUserRoleConnection(applicationID: string): Promise<void> {
        await this._manager.authRequest<null>({
            method: "DELETE",
            path: Routes.OAUTH_ROLE_CONNECTION(applicationID),
        });
    }

    /**
     * Exchange a code for an access token.
     * @param options The options for exchanging the code.
     * @caching This method **does not** cache its result.
     * @see [Access Token Exchange](https://discord.com/developers/docs/topics/oauth2#authorization-code-grant-access-token-exchange-example)
     */
    async exchangeCode(options: Types.OAuth.ExchangeCodeOptions): Promise<Types.OAuth.ExchangeCodeResponse> {
        options = this._manager.client.util._freeze(options);
        const form = new FormData();
        form.append("client_id", options.clientID);
        if (options.clientSecret !== undefined) {
            form.append("client_secret", options.clientSecret);
        }
        form.append("code", options.code);
        if (options.codeVerifier !== undefined) {
            form.append("code_verifier", options.codeVerifier);
        }
        form.append("grant_type", "authorization_code");
        form.append("redirect_uri", options.redirectURI);
        return this._manager.authRequest<Types.OAuth.RawExchangeCodeResponse>({
            method: "POST",
            path: Routes.OAUTH_TOKEN,
            form,
        }).then(data => ({
            accessToken: data.access_token,
            expiresIn: data.expires_in,
            refreshToken: data.refresh_token,
            scopes: data.scope.split(" "),
            tokenType: data.token_type,
            webhook: data.webhook ? new Webhook(data.webhook, this._manager.client) : null,
        }));
    }

    /**
     * Get the current OAuth2 application's information.
     * @caching This method **does not** cache its result.
     * @see [Get Current Bot Application Information](https://discord.com/developers/docs/topics/oauth2#get-current-bot-application-information)
     */
    async getApplication(): Promise<OAuthApplication> {
        return this._manager.authRequest<Types.Applications.RESTOAuthApplication>({
            method: "GET",
            path: Routes.OAUTH_APPLICATION,
        }).then(data => new OAuthApplication(data, this._manager.client));
    }

    /**
     * Get information about the current authorization.
     *
     * Note: OAuth only. Bots cannot use this.
     * @caching This method **does** cache part of its result.
     * @caches {@link Client#users | Client#users}
     * @see [Get Current Authorization Information](https://discord.com/developers/docs/topics/oauth2#get-current-authorization-information)
     */
    async getCurrentAuthorizationInformation(): Promise<Types.OAuth.AuthorizationInformation> {
        return this._manager.authRequest<Types.OAuth.RawAuthorizationInformation>({
            method: "GET",
            path: Routes.OAUTH_INFO,
        }).then(data => ({
            application: new PartialApplication(data.application, this._manager.client),
            expires: new Date(data.expires),
            scopes: data.scopes,
            user: this._manager.client.users.update(data.user),
        }));
    }

    /**
     * Get the connections of the currently authenticated user.
     *
     * Note: Requires the `connections` scope when using oauth.
     * @caching This method **does not** cache its result.
     * @see [Get Current User Connections](https://discord.com/developers/docs/resources/user#get-current-user-connections)
     */
    async getCurrentConnections(): Promise<Array<Types.OAuth.Connection>> {
        return this._manager.authRequest<Array<Types.OAuth.RawConnection>>({
            method: "GET",
            path: Routes.OAUTH_CONNECTIONS,
        }).then(data => data.map(connection => ({
            friendSync: connection.friend_sync,
            id: connection.id,
            integrations: connection.integrations?.map(integration => new Integration(integration, this._manager.client)),
            name: connection.name,
            revoked: connection.revoked,
            showActivity: connection.show_activity,
            twoWayLink: connection.two_way_link,
            type: connection.type,
            verified: connection.verified,
            visibility: connection.visibility,
        })));
    }

    /**
     * Get the guild member information about the currently authenticated user.
     *
     * Note: OAuth only. Requires the `guilds.members.read` scope. Bots cannot use this.
     * @param guildID the ID of the guild
     * @caching This method **does not** cache its result.
     * @see [Get Current User Guild Member](https://discord.com/developers/docs/resources/user#get-current-user-guild-member)
     */
    async getCurrentGuildMember(guildID: string): Promise<Member> {
        return this._manager.authRequest<Types.Guilds.RESTMember>({
            method: "GET",
            path: Routes.OAUTH_GUILD_MEMBER(guildID),
        }).then(data => new Member(data, this._manager.client, guildID));
    }

    /**
     * Get the currently authenticated user's guilds. Note these are missing several properties gateway guilds have.
     * @param options The options for getting the current user's guilds.
     * @caching This method **does not** cache its result.
     * @see [Get Current User Guilds](https://discord.com/developers/docs/resources/user#get-current-user-guilds)
     */
    async getCurrentGuilds(options?: Types.OAuth.GetCurrentGuildsOptions): Promise<Array<OAuthGuild>> {
        const query = new QueryBuilder();
        query.setIfPresent("after", options?.after);
        query.setIfPresent("before", options?.before);
        query.setIfPresent("limit", options?.limit);
        query.setIfPresent("shard", options?.shard);
        query.setIfPresent("with_counts", options?.withCounts);
        return this._manager.authRequest<Array<Types.Guilds.RawOAuthGuild>>({
            method: "GET",
            path: Routes.OAUTH_GUILDS,
            query,
        }).then(data => data.map(d => new OAuthGuild(d, this._manager.client)));
    }

    /**
     * Get the currently authenticated user's information.
     * @caching This method **does not** cache its result.
     * @see [Get Current User](https://discord.com/developers/docs/resources/user#get-current-user)
     */
    async getCurrentUser(): Promise<ExtendedUser> {
        return this._manager.authRequest<Types.Users.RawOAuthUser>({
            method: "GET",
            path: Routes.OAUTH_CURRENT_USER,
        }).then(data => new ExtendedUser(data, this._manager.client));
    }

    /**
     * Get the currently authenticated user's entitlements for an application.
     * @caching This method **may** cache its result. If an entitlement's application id is the client's application id.
     * @caches {@link ClientApplication#entitlements | ClientApplication#entitlements}
     * @see [List User Application Entitlements (docs.discord.food)](https://docs.discord.food/resources/entitlement#list-user-application-entitlements)
     */
    async getEntitlements(applicationID: string): Promise<Array<Entitlement | TestEntitlement>> {
        return this._manager.authRequest<Array<Types.Applications.RawEntitlement | Types.Applications.RawTestEntitlement>>({
            method: "GET",
            path: Routes.OAUTH_ENTITLEMENTS(applicationID),
        }).then(data => data.map(d => this._manager.client.util.updateEntitlement(d)));
    }

    // eslint-disable-next-line jsdoc/no-restricted-syntax -- makes no request, so there's no endpoint to link
    /**
     * Get a helper instance that can be used with a specific access token.
     * @param accessToken The access token. Must be prefixed with `Bearer `.
     */
    getHelper(accessToken: string): OAuthHelper {
        return new OAuthHelper(this._manager, accessToken);
    }

    /**
     * Get the OIDC JWKS keys
     * @see [Get OpenID Connect Keys (docs.discord.food)](https://docs.discord.food/topics/oauth2#get-openid-connect-keys)
     */
    async getOIDCKeys(): Promise<Array<Types.OAuth.OIDCKey>> {
        return this._manager.request<{ keys: Array<Types.OAuth.OIDCKey> }>({
            method: "GET",
            path: Routes.OAUTH_OIDC_KEYS,
        }).then(data => data.keys);
    }

    /**
     * Get the OIDC userinfo.
     *
     * Note: requires the `openid` scope.
     * @see [Get OpenID User Information (docs.discord.food)](https://docs.discord.food/topics/oauth2#get-openid-user-information)
     */
    async getOIDCUserInfo(): Promise<Types.OAuth.OIDCUserInfo> {
        return this._manager.authRequest<Types.OAuth.RawOIDCUserInfo>({
            method: "GET",
            path: Routes.OAUTH_OIDC_USERINFO,
        }).then(data => ({
            email: data.email,
            emailVerified: data.email_verified,
            locale: data.locale,
            nickname: data.nickname,
            picture: data.picture,
            preferredUsername: data.preferred_username,
            sub: data.sub,
        }));
    }

    /**
     * Get an application's role connection metadata records.
     * @param applicationID The ID of the application.
     * @caching This method **does not** cache its result.
     * @see [Get Application Role Connection Metadata Records](https://discord.com/developers/docs/resources/application-role-connection-metadata#get-application-role-connection-metadata-records)
     */
    async getRoleConnectionsMetadata(applicationID: string): Promise<Array<Types.OAuth.RoleConnectionMetadata>> {
        return this._manager.authRequest<Array<Types.OAuth.RawRoleConnectionMetadata>>({
            method: "GET",
            path: Routes.ROLE_CONNECTIONS_METADATA(applicationID),
        }).then(data => data.map(d => ({
            description: d.description,
            descriptionLocalizations: d.description_localizations,
            key: d.key,
            name: d.name,
            nameLocalizations: d.name_localizations,
            type: d.type,
        })));
    }

    /**
     * Get the authenticated user's role connection object for an application. This requires the `role_connections.write` scope.
     * @param applicationID The ID of the application.
     * @caching This method **does not** cache its result.
     * @see [Get Current User Application Role Connection](https://discord.com/developers/docs/resources/user#get-current-user-application-role-connection)
     */
    async getUserRoleConnection(applicationID: string): Promise<Types.OAuth.RoleConnection> {
        return this._manager.authRequest<Types.OAuth.RawRoleConnection>({
            method: "GET",
            path: Routes.OAUTH_ROLE_CONNECTION(applicationID),
        }).then(data => ({
            metadata: Object.entries(data.metadata).map(([key, value]) => ({
                [key]: {
                    description: value.description,
                    descriptionLocalizations: value.description_localizations,
                    key: value.key,
                    name: value.name,
                    nameLocalizations: value.name_localizations,
                    type: value.type,
                },
            })).reduce((a, b) => ({ ...a, ...b })),
            platformName: data.platform_name,
            platformUsername: data.platform_username,
        }));
    }

    /**
     * Refresh an existing access token.
     * @param options The options for refreshing the token.
     * @caching This method **does not** cache its result.
     * @see [Refresh Token Exchange](https://discord.com/developers/docs/topics/oauth2#authorization-code-grant-refresh-token-exchange-example)
     */
    async refreshToken(options: Types.OAuth.RefreshTokenOptions): Promise<Types.OAuth.RefreshTokenResponse> {
        options = this._manager.client.util._freeze(options);
        const form = new FormData();
        form.append("client_id", options.clientID);
        if (options.clientSecret !== undefined) {
            form.append("client_secret", options.clientSecret);
        }
        form.append("grant_type", "refresh_token");
        form.append("refresh_token", options.refreshToken);
        return this._manager.authRequest<Types.OAuth.RawRefreshTokenResponse>({
            method: "POST",
            path: Routes.OAUTH_TOKEN,
            form,
        }).then(data => ({
            accessToken: data.access_token,
            expiresIn: data.expires_in,
            refreshToken: data.refresh_token,
            scopes: data.scope.split(" "),
            tokenType: data.token_type,
        }));
    }

    /**
     * Revoke an access token.
     * @param options The options for revoking the token.
     * @caching This method **does not** cache its result.
     * @see [Token Revocation](https://discord.com/developers/docs/topics/oauth2#authorization-code-grant-token-revocation-example)
     */
    async revokeToken(options: Types.OAuth.RevokeTokenOptions): Promise<void> {
        options = this._manager.client.util._freeze(options);
        const form = new FormData();
        form.append("client_id", options.clientID);
        form.append("client_secret", options.clientSecret);
        form.append("token", options.token);
        await this._manager.authRequest<null>({
            method: "POST",
            path: Routes.OAUTH_TOKEN_REVOKE,
            form,
        });
    }

    /**
     * Update an application's role connections metadata.
     * @param applicationID The ID of the application.
     * @param metadata The metadata records.
     * @caching This method **does not** cache its result.
     * @see [Update Application Role Connection Metadata Records](https://discord.com/developers/docs/resources/application-role-connection-metadata#update-application-role-connection-metadata-records)
     */
    async updateRoleConnectionsMetadata(applicationID: string, metadata: Array<Types.OAuth.RoleConnectionMetadata>): Promise<Array<Types.OAuth.RoleConnectionMetadata>> {
        return this._manager.authRequest<Array<Types.OAuth.RawRoleConnectionMetadata>>({
            method: "PUT",
            path: Routes.ROLE_CONNECTIONS_METADATA(applicationID),
            json: metadata.map(d => ({
                description: d.description,
                description_localizations: d.descriptionLocalizations,
                key: d.key,
                name: d.name,
                name_localizations: d.nameLocalizations,
                type: d.type,
            })),
        }).then(data => data.map(d => ({
            description: d.description,
            descriptionLocalizations: d.description_localizations,
            key: d.key,
            name: d.name,
            nameLocalizations: d.name_localizations,
            type: d.type,
        })));
    }

    /**
     * Update the authenticated user's role connection object for an application. This requires the `role_connections.write` scope.
     * @param applicationID The ID of the application.
     * @param data The metadata to update.
     * @caching This method **does not** cache its result.
     * @see [Update Current User Application Role Connection](https://discord.com/developers/docs/resources/user#update-current-user-application-role-connection)
     */
    async updateUserRoleConnection(applicationID: string, data: Types.OAuth.UpdateUserApplicationRoleConnectionOptions): Promise<Types.OAuth.RoleConnection> {
        return this._manager.authRequest<Types.OAuth.RawRoleConnection>({
            method: "PUT",
            path: Routes.OAUTH_ROLE_CONNECTION(applicationID),
            json: {
                metadata: data.metadata,
                platform_name: data.platformName,
                platform_username: data.platformUsername,
            },
        }).then(d => ({
            metadata: Object.entries(d.metadata).map(([key, value]) => ({
                [key]: {
                    description: value.description,
                    descriptionLocalizations: value.description_localizations,
                    key: value.key,
                    name: value.name,
                    nameLocalizations: value.name_localizations,
                    type: value.type,
                },
            })).reduce((a, b) => ({ ...a, ...b })),
            platformName: d.platform_name,
            platformUsername: d.platform_username,
        }));
    }
}
