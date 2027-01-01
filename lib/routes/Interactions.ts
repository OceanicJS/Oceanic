/** @module REST/Interactions */
import { InteractionResponseTypes } from "../Constants";
import QueryBuilder from "../util/QueryBuilder";
import * as Routes from "../util/Routes";

import type RESTManager from "../rest/RESTManager";
import type Message from "../structures/Message";
import type * as Types from "../types/namespaced";

/** Various methods for interacting with interactions. Located at {@link Client#rest | Client#rest}{@link RESTManager#interactions | .interactions}. */
export default class Interactions {
    private _manager: RESTManager;
    constructor(manager: RESTManager) {
        this._manager = manager;
    }

    /**
     * Create a followup message.
     * @param applicationID The ID of the application.
     * @param interactionToken The token of the interaction.
     * @param options The options for creating the followup message.
     * @caching This method **does not** cache its result.
     * @see [Create Followup Message](https://discord.com/developers/docs/interactions/receiving-and-responding#create-followup-message)
     */
    async createFollowupMessage<T extends Types.Channels.AnyTextableChannel | Types.Shared.Uncached>(applicationID: string, interactionToken: string, options: Types.Interactions.InteractionContent): Promise<Message<T>> {
        return this._manager.webhooks.execute<T>(applicationID, interactionToken, options as Types.Webhooks.ExecuteWebhookWaitOptions);
    }

    /**
     * Create an initial interaction response.
     * @param interactionID The ID of the interaction.
     * @param interactionToken The token of the interaction.
     * @param options The options for creating the interaction response.
     * @param withResponse Whether to include the response in the result.
     * @caching This method **does not** cache its result.
     * @see [Create Interaction Response](https://discord.com/developers/docs/interactions/receiving-and-responding#create-interaction-response)
     */
    async createInteractionResponse(interactionID: string, interactionToken: string, options: Types.Interactions.InteractionResponse, withResponse?: false): Promise<null>;
    async createInteractionResponse<CH extends Types.Channels.AnyInteractionChannel | Types.Shared.Uncached = Types.Channels.AnyInteractionChannel | Types.Shared.Uncached>(interactionID: string, interactionToken: string, options: Types.Interactions.InteractionResponse, withResponse: true): Promise<Types.Interactions.InteractionCallbackResponse<CH>>;
    async createInteractionResponse<CH extends Types.Channels.AnyInteractionChannel | Types.Shared.Uncached = Types.Channels.AnyInteractionChannel | Types.Shared.Uncached>(interactionID: string, interactionToken: string, options: Types.Interactions.InteractionResponse, withResponse = false): Promise<Types.Interactions.InteractionCallbackResponse<CH> | null> {
        options = this._manager.client.util._freeze(options);
        let data: unknown;
        switch (options.type) {
            case InteractionResponseTypes.PONG:
            case InteractionResponseTypes.PREMIUM_REQUIRED:
            case InteractionResponseTypes.LAUNCH_ACTIVITY: {
                break;
            }
            case InteractionResponseTypes.CHANNEL_MESSAGE_WITH_SOURCE:
            case InteractionResponseTypes.UPDATE_MESSAGE: {
                data = {
                    allowed_mentions: this._manager.client.util.formatAllowedMentions(options.data.allowedMentions),
                    attachments: options.data.attachments ? this._manager.client.util.attachmentsToRaw(options.data.attachments) : undefined,
                    content: options.data.content,
                    components: options.data.components ? this._manager.client.util.componentsToRaw(options.data.components) : undefined,
                    embeds: options.data.embeds ? this._manager.client.util.embedsToRaw(options.data.embeds) : undefined,
                    flags: options.data.flags,
                    poll: options.data.poll ? {
                        allow_multiselect: options.data.poll.allowMultiselect,
                        answers: options.data.poll.answers.map(a => ({
                            poll_media: a.pollMedia,
                        })),
                        duration: options.data.poll.duration,
                        layout_type: options.data.poll.layoutType,
                        question: options.data.poll.question,
                    } : undefined,
                };
                break;
            }

            case InteractionResponseTypes.APPLICATION_COMMAND_AUTOCOMPLETE_RESULT: {
                data = {
                    choices: options.data.choices.map(d => ({
                        name: d.name,
                        name_localizations: d.nameLocalizations,
                        value: d.value,
                    })),
                };
                break;
            }

            case InteractionResponseTypes.MODAL: {
                data = {
                    custom_id: options.data.customID,
                    components: this._manager.client.util.componentsToRaw(options.data.components),
                    title: options.data.title,
                };
                break;
            }

            default: {
                data = options.data;
                break;
            }
        }
        const query = new QueryBuilder();
        if (withResponse) query.set("with_response", "true");
        return this._manager.authRequest<Types.Interactions.RawInteractionCallbackResponse>({
            method: "POST",
            path: Routes.INTERACTION_CALLBACK(interactionID, interactionToken),
            route: "/interactions/:id/:token/callback",
            json: {
                data,
                type: options.type,
            },
            query,
            files: "data" in options && options.data && "files" in options.data ? options.data.files : undefined,
        }).then((d) => {
            if (withResponse) {
                return {
                    interaction: {
                        activityInstanceID: d.interaction.activity_instance_id,
                        id: d.interaction.id,
                        responseMessageEphemeral: d.interaction.response_message_ephemeral,
                        responseMessageID: d.interaction.response_message_id,
                        responseMessageLoading: d.interaction.response_message_loading,
                        type: d.interaction.type,
                    },
                    resource: d.resource ? {
                        type: d.resource.type,
                        activityInstance: d.resource.activity_instance,
                        message: d.resource.message ? this._manager.client.util.updateMessage(d.resource.message) : undefined,
                    } : undefined,
                };
            }

            return null;
        });
    }

    /**
     * Delete a follow-up message.
     * @param applicationID The ID of the application.
     * @param interactionToken The token of the interaction.
     * @param messageID The ID of the message.
     * @caching This method **does not** cache its result.
     * @see [Delete Followup Message](https://discord.com/developers/docs/interactions/receiving-and-responding#delete-followup-message)
     */
    async deleteFollowupMessage(applicationID: string, interactionToken: string, messageID: string): Promise<void> {
        await this._manager.webhooks.deleteMessage(applicationID, interactionToken, messageID);
    }

    /**
     * Delete the original interaction response.
     * @param applicationID The ID of the application.
     * @param interactionToken The token of the interaction.
     * @caching This method **does not** cache its result.
     * @see [Delete Original Interaction Response](https://discord.com/developers/docs/interactions/receiving-and-responding#delete-original-interaction-response)
     */
    async deleteOriginalMessage(applicationID: string, interactionToken: string): Promise<void> {
        await this.deleteFollowupMessage(applicationID, interactionToken, "@original");
    }

    /**
     * Edit a followup message.
     * @param applicationID The ID of the application.
     * @param interactionToken The token of the interaction.
     * @param messageID The ID of the message.
     * @param options The options for editing the followup message.
     * @caching This method **does not** cache its result.
     * @see [Edit Followup Message](https://discord.com/developers/docs/interactions/receiving-and-responding#edit-followup-message)
     */
    async editFollowupMessage<T extends Types.Channels.AnyTextableChannel | Types.Shared.Uncached>(applicationID: string, interactionToken: string, messageID: string, options: Types.Interactions.EditInteractionContent): Promise<Message<T>> {
        return this._manager.webhooks.editMessage<T>(applicationID, interactionToken, messageID, options);
    }

    /**
     * Edit an original interaction response.
     * @param applicationID The ID of the application.
     * @param interactionToken The token of the interaction.
     * @param options The options for editing the original message.
     * @caching This method **does not** cache its result.
     * @see [Edit Original Interaction Response](https://discord.com/developers/docs/interactions/receiving-and-responding#edit-original-interaction-response)
     */
    async editOriginalMessage<T extends Types.Channels.AnyTextableChannel | Types.Shared.Uncached>(applicationID: string, interactionToken: string, options: Types.Interactions.EditInteractionContent): Promise<Message<T>> {
        return this.editFollowupMessage<T>(applicationID, interactionToken, "@original", options);
    }

    /**
     * Get a followup message.
     * @param applicationID The ID of the application.
     * @param interactionToken The token of the interaction.
     * @param messageID The ID of the message.
     * @caching This method **does not** cache its result.
     * @see [Get Followup Message](https://discord.com/developers/docs/interactions/receiving-and-responding#get-followup-message)
     */
    async getFollowupMessage<T extends Types.Channels.AnyTextableChannel | Types.Shared.Uncached>(applicationID: string, interactionToken: string, messageID: string): Promise<Message<T>> {
        return this._manager.webhooks.getMessage<T>(applicationID, interactionToken, messageID);
    }

    /**
     * Get an original interaction response.
     * @param applicationID The ID of the application.
     * @param interactionToken The token of the interaction.
     * @caching This method **does not** cache its result.
     * @see [Get Original Interaction Response](https://discord.com/developers/docs/interactions/receiving-and-responding#get-original-interaction-response)
     */
    async getOriginalMessage<T extends Types.Channels.AnyTextableChannel | Types.Shared.Uncached>(applicationID: string, interactionToken: string): Promise<Message<T>> {
        return this.getFollowupMessage(applicationID, interactionToken, "@original");
    }
}
