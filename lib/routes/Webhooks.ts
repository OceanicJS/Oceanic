/** @module REST/Webhooks */
import Message from "../structures/Message";
import Webhook from "../structures/Webhook";
import QueryBuilder from "../util/QueryBuilder";
import * as Routes from "../util/Routes";

import type RESTManager from "../rest/RESTManager";
import type * as Types from "../types/namespaced";

/** Various methods for interacting with webhooks. Located at {@link Client#rest | Client#rest}{@link RESTManager#webhooks | .webhooks}. */
export default class Webhooks {
    private _manager: RESTManager;
    constructor(manager: RESTManager) {
        this._manager = manager;
    }

    /**
     * Create a channel webhook.
     * @param channelID The ID of the channel to create the webhook in.
     * @param options The options to create the webhook with.
     * @caching This method **does not** cache its result.
     * @see [Create Webhook](https://discord.com/developers/docs/resources/webhook#create-webhook)
     */
    async create(channelID: string, options: Types.Webhooks.CreateWebhookOptions): Promise<Webhook> {
        options = this._manager.client.util._freeze(options);
        let avatar: string | undefined;
        if (options.avatar) {
            avatar = this._manager.client.util._convertImage(options.avatar, "avatar");
        }
        return this._manager.authRequest<Types.Webhooks.RawWebhook>({
            method: "POST",
            path: Routes.CHANNEL_WEBHOOKS(channelID),
            json: {
                avatar,
                name: options.name,
            },
            reason: options.reason,
        }).then(data => new Webhook(data, this._manager.client));
    }

    /**
     * Delete a webhook.
     * @param webhookID The ID of the webhook.
     * @param reason The reason for deleting the webhook.
     * @caching This method **does not** cache its result.
     * @see [Delete Webhook](https://discord.com/developers/docs/resources/webhook#delete-webhook)
     */
    async delete(webhookID: string, reason?: string): Promise<void> {
        await this._manager.authRequest<null>({
            method: "DELETE",
            path: Routes.WEBHOOK(webhookID),
            reason,
        });
    }

    /**
     * Delete a webhook message.
     * @param webhookID The ID of the webhook.
     * @param token The token of the webhook.
     * @param messageID The ID of the message.
     * @param options The options for deleting the message.
     * @caching This method **does not** cache its result.
     * @see [Delete Webhook Message](https://discord.com/developers/docs/resources/webhook#delete-webhook-message)
     */
    async deleteMessage(webhookID: string, token: string, messageID: string, options?: Types.Webhooks.DeleteWebhookMessageOptions): Promise<void> {
        const query = new QueryBuilder();
        query.setIfPresent("thread_id", options?.threadID);
        await this._manager.authRequest<null>({
            method: "DELETE",
            path: Routes.WEBHOOK_MESSAGE(webhookID, token, messageID),
            query,
        });
    }

    /**
     * Delete a webhook via its token.
     * @param webhookID The ID of the webhook.
     * @param token The token of the webhook.
     * @caching This method **does not** cache its result.
     * @see [Delete Webhook with Token](https://discord.com/developers/docs/resources/webhook#delete-webhook-with-token)
     */
    async deleteToken(webhookID: string, token: string): Promise<void> {
        await this._manager.authRequest<null>({
            method: "DELETE",
            path: Routes.WEBHOOK(webhookID, token),
        });
    }

    /**
     * Edit a webhook.
     * @param webhookID The ID of the webhook.
     * @param options The options for editing the webhook.
     * @caching This method **does not** cache its result.
     * @see [Modify Webhook](https://discord.com/developers/docs/resources/webhook#modify-webhook)
     */
    async edit(webhookID: string, options: Types.Webhooks.EditWebhookOptions): Promise<Webhook> {
        options = this._manager.client.util._freeze(options);
        let avatar: string | undefined;
        if (options.avatar) {
            avatar = this._manager.client.util._convertImage(options.avatar, "avatar");
        }
        return this._manager.authRequest<Types.Webhooks.RawWebhook>({
            method: "PATCH",
            path: Routes.WEBHOOK(webhookID),
            json: {
                avatar,
                channel_id: options.channelID,
                name: options.name,
            },
            reason: options.reason,
        }).then(data => new Webhook(data, this._manager.client));
    }

    /**
     * Edit a webhook message.
     * @param webhookID The ID of the webhook.
     * @param token The token of the webhook.
     * @param messageID The ID of the message to edit.
     * @param options The options for editing the message.
     * @caching This method **does not** cache its result.
     * @see [Edit Webhook Message](https://discord.com/developers/docs/resources/webhook#edit-webhook-message)
     */
    async editMessage<T extends Types.Channels.AnyTextableChannel | Types.Shared.Uncached>(webhookID: string, token: string, messageID: string, options: Types.Webhooks.EditWebhookMessageOptions): Promise<Message<T>> {
        options = this._manager.client.util._freeze(options);
        const query = new QueryBuilder();
        query.setIfPresent("thread_id", options.threadID);
        return this._manager.authRequest<Types.Channels.RawMessage>({
            method: "PATCH",
            path: Routes.WEBHOOK_MESSAGE(webhookID, token, messageID),
            json: {
                allowed_mentions: this._manager.client.util.formatAllowedMentions(options.allowedMentions),
                attachments: options.attachments ? this._manager.client.util.attachmentsToRaw(options.attachments) : options.attachments,
                components: options.components ? this._manager.client.util.componentsToRaw(options.components) : undefined,
                content: options.content,
                embeds: options.embeds ? this._manager.client.util.embedsToRaw(options.embeds) : undefined,
                flags: options.flags,
                poll: options.poll ? {
                    allow_multiselect: options.poll.allowMultiselect,
                    answers: options.poll.answers.map(a => ({
                        poll_media: a.pollMedia,
                    })),
                    duration: options.poll.duration,
                    layout_type: options.poll.layoutType,
                    question: options.poll.question,
                } : undefined,
            },
            query,
            files: options.files ?? undefined,
        }).then(data => new Message<T>(data, this._manager.client));
    }

    /**
     * Edit a webhook via its token.
     * @param webhookID The ID of the webhook.
     * @param options The options for editing the webhook.
     * @caching This method **does not** cache its result.
     * @see [Modify Webhook with Token](https://discord.com/developers/docs/resources/webhook#modify-webhook-with-token)
     */
    async editToken(webhookID: string, token: string, options: Types.Webhooks.EditWebhookTokenOptions): Promise<Webhook> {
        options = this._manager.client.util._freeze(options);
        let avatar: string | undefined;
        if (options.avatar) {
            avatar = this._manager.client.util._convertImage(options.avatar, "avatar");
        }
        return this._manager.authRequest<Types.Webhooks.RawWebhook>({
            method: "PATCH",
            path: Routes.WEBHOOK(webhookID, token),
            json: {
                avatar,
                name: options.name,
            },
        }).then(data => new Webhook(data, this._manager.client));
    }

    /**
     * Execute a webhook.
     * @param webhookID The ID of the webhook.
     * @param token The token of the webhook.
     * @param options The options for executing the webhook.
     * @caching This method **does not** cache its result.
     * @see [Execute Webhook](https://discord.com/developers/docs/resources/webhook#execute-webhook)
     */
    async execute<T extends Types.Channels.AnyTextableChannel | Types.Shared.Uncached>(webhookID: string, token: string, options: Types.Webhooks.ExecuteWebhookWaitOptions): Promise<Message<T>>;
    async execute(webhookID: string, token: string, options: Types.Webhooks.ExecuteWebhookOptions): Promise<void>;
    async execute<T extends Types.Channels.AnyTextableChannel | Types.Shared.Uncached>(webhookID: string, token: string, options: Types.Webhooks.ExecuteWebhookOptions): Promise<Message<T> | void> {
        options = this._manager.client.util._freeze(options);
        const query = new QueryBuilder();
        query.setIfPresent("wait", options.wait);
        query.setIfPresent("with_components", options.withComponents);
        query.setIfPresent("thread_id", options.threadID);
        return this._manager.authRequest<Types.Channels.RawMessage | null>({
            method: "POST",
            path: Routes.WEBHOOK(webhookID, token),
            query,
            json: {
                allowed_mentions: this._manager.client.util.formatAllowedMentions(options.allowedMentions),
                attachments: options.attachments ? this._manager.client.util.attachmentsToRaw(options.attachments) : undefined,
                avatar_url: options.avatarURL,
                components: options.components ? this._manager.client.util.componentsToRaw(options.components) : undefined,
                content: options.content,
                embeds: options.embeds ? this._manager.client.util.embedsToRaw(options.embeds) : undefined,
                flags: options.flags,
                poll: options.poll ? {
                    allow_multiselect: options.poll.allowMultiselect,
                    answers: options.poll.answers.map(a => ({
                        poll_media: a.pollMedia,
                    })),
                    duration: options.poll.duration,
                    layout_type: options.poll.layoutType,
                    question: options.poll.question,
                } : undefined,
                thread_name: options.threadName,
                tts: options.tts,
                username: options.username,
            },
            files: options.files,
        }).then(res => res === null ? undefined : new Message(res, this._manager.client));
    }

    /**
     * Execute a GitHub compatible webhook.
     * @param webhookID The ID of the webhook.
     * @param token The token of the webhook.
     * @param options The options to send. See GitHub's documentation for more information.
     * @caching This method **does not** cache its result.
     * @see [Execute GitHub-Compatible Webhook](https://discord.com/developers/docs/resources/webhook#execute-github-compatible-webhook)
     */
    async executeGithub(webhookID: string, token: string, options: Record<string, unknown> & { wait: false }): Promise<void>;
    async executeGithub<T extends Types.Channels.AnyTextableChannel | Types.Shared.Uncached>(webhookID: string, token: string, options: Record<string, unknown> & { wait?: true }): Promise<Message<T>>;
    async executeGithub<T extends Types.Channels.AnyTextableChannel | Types.Shared.Uncached>(webhookID: string, token: string, options: Record<string, unknown> & { wait?: boolean }): Promise<Message<T> | void> {
        options = this._manager.client.util._freeze(options);
        const query = new QueryBuilder();
        query.setIfPresent("wait", options.wait);
        return this._manager.authRequest<Types.Channels.RawMessage | null>({
            method: "POST",
            path: Routes.WEBHOOK_PLATFORM(webhookID, token, "github"),
            query,
            json: options,
        }).then(res => res === null ? undefined : new Message(res, this._manager.client));
    }

    /**
     * Execute a slack compatible webhook.
     * @param webhookID The ID of the webhook.
     * @param token The token of the webhook.
     * @param options The options to send. See [Slack's Documentation](https://api.slack.com/incoming-webhooks) for more information.
     * @caching This method **does not** cache its result.
     * @see [Execute Slack-Compatible Webhook](https://discord.com/developers/docs/resources/webhook#execute-slack-compatible-webhook)
     */
    async executeSlack(webhookID: string, token: string, options: Record<string, unknown> & { wait: false }): Promise<void>;
    async executeSlack<T extends Types.Channels.AnyTextableChannel | Types.Shared.Uncached>(webhookID: string, token: string, options: Record<string, unknown> & { wait?: true }): Promise<Message<T>>;
    async executeSlack<T extends Types.Channels.AnyTextableChannel | Types.Shared.Uncached>(webhookID: string, token: string, options: Record<string, unknown> & { wait?: boolean }): Promise<Message<T> | void> {
        options = this._manager.client.util._freeze(options);
        const query = new QueryBuilder();
        query.setIfPresent("wait", options.wait);
        return this._manager.authRequest<Types.Channels.RawMessage | null>({
            method: "POST",
            path: Routes.WEBHOOK_PLATFORM(webhookID, token, "slack"),
            query,
            json: options,
        }).then(res => res === null ? undefined : new Message(res, this._manager.client));
    }

    /**
     * Get a webhook by ID (and optionally token).
     * @param webhookID The ID of the webhook.
     * @param token The token of the webhook.
     * @caching This method **does not** cache its result.
     * @see [Get Webhook](https://discord.com/developers/docs/resources/webhook#get-webhook)
     * @see [Get Webhook with Token](https://discord.com/developers/docs/resources/webhook#get-webhook-with-token)
     */
    async get(webhookID: string, token?: string): Promise<Webhook> {
        return this._manager.authRequest<Types.Webhooks.RawWebhook>({
            method: "GET",
            path: Routes.WEBHOOK(webhookID, token),
        }).then(data => new Webhook(data, this._manager.client));
    }

    /**
     * Get the webhooks in the specified channel.
     * @param channelID The ID of the channel to get the webhooks of.
     * @caching This method **does not** cache its result.
     * @see [Get Channel Webhooks](https://discord.com/developers/docs/resources/webhook#get-channel-webhooks)
     */
    async getForChannel(channelID: string): Promise<Array<Webhook>> {
        return this._manager.authRequest<Array<Types.Webhooks.RawWebhook>>({
            method: "GET",
            path: Routes.CHANNEL_WEBHOOKS(channelID),
        }).then(data => data.map(d => new Webhook(d, this._manager.client)));
    }

    /**
     * Get the webhooks in the specified guild.
     * @param guildID The ID of the guild to get the webhooks of.
     * @caching This method **does not** cache its result.
     * @see [Get Guild Webhooks](https://discord.com/developers/docs/resources/webhook#get-guild-webhooks)
     */
    async getForGuild(guildID: string): Promise<Array<Webhook>> {
        return this._manager.authRequest<Array<Types.Webhooks.RawWebhook>>({
            method: "GET",
            path: Routes.GUILD_WEBHOOKS(guildID),
        }).then(data => data.map(d => new Webhook(d, this._manager.client)));
    }

    /**
     * Get a webhook message.
     * @param webhookID The ID of the webhook.
     * @param token The token of the webhook.
     * @param messageID The ID of the message.
     * @param threadID The ID of the thread the message is in.
     * @caching This method **does not** cache its result.
     * @see [Get Webhook Message](https://discord.com/developers/docs/resources/webhook#get-webhook-message)
     */
    async getMessage<T extends Types.Channels.AnyTextableChannel | Types.Shared.Uncached>(webhookID: string, token: string, messageID: string, threadID?: string): Promise<Message<T>> {
        const query = new QueryBuilder();
        query.setIfPresent("thread_id", threadID);
        return this._manager.authRequest<Types.Channels.RawMessage>({
            method: "GET",
            path: Routes.WEBHOOK_MESSAGE(webhookID, token, messageID),
            query,
        }).then(data => new Message<T>(data, this._manager.client));
    }
}
