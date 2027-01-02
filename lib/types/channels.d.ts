/** @module Types/Channels */
import type * as Types from "./namespaced";
import type {
    ButtonStyles,
    ChannelTypes,
    ComponentTypes,
    InteractionTypes,
    MenuActionItemStyles,
    MessageActivityTypes,
    MessageTypes,
    OverwriteTypes,
    SelectMenuTypes,
    SortOrderTypes,
    StickerFormatTypes,
    TextInputStyles,
    ThreadAutoArchiveDuration,
    ThumbnailSizes,
    VideoQualityModes,
    ForumLayoutTypes,
    ChannelTypeMap,
    PrivateChannelTypes,
    NotImplementedChannelTypes,
    GuildChannelTypes,
    ThreadChannelTypes,
    GuildChannelsWithoutThreadsTypes,
    EditableChannelTypes,
    TextableChannelTypes,
    TextableGuildChannelTypes,
    TextableChannelsWithoutThreadsTypes,
    TextableGuildChannelsWithoutThreadsTypes,
    VoiceChannelTypes,
    InteractionChannelTypes,
    InviteChannelTypes,
    ImplementedChannelTypes,
    ThreadOnlyChannelTypes,
    ReactionType,
    PollLayoutType,
    SeparatorSpacingSize,
    GuildInviteChannelTypes,
    DMInviteChannelTypes,
    MessageReferenceType,
    FilterFileTypes,
    CheckpointVersions,
    CheckpointCardColorPalettes,
    CheckpointCharacterAuras,
    CheckpointCharacterBases,
    CheckpointCharacterFaces,
    CheckpointCharacterHats,
    CheckpointCharacterOutfits,
    CheckpointCharacterShoes,
    CheckpointCharacterWearables,
} from "../Constants";
import type AnnouncementChannel from "../structures/AnnouncementChannel";
import type AnnouncementThreadChannel from "../structures/AnnouncementThreadChannel";
import type Attachment from "../structures/Attachment";
import type CategoryChannel from "../structures/CategoryChannel";
import type ForumChannel from "../structures/ForumChannel";
import type Guild from "../structures/Guild";
import type GuildChannel from "../structures/GuildChannel";
import type Invite from "../structures/Invite";
import type MediaChannel from "../structures/MediaChannel";
import type Member from "../structures/Member";
import type Message from "../structures/Message";
import type PrivateThreadChannel from "../structures/PrivateThreadChannel";
import type PublicThreadChannel from "../structures/PublicThreadChannel";
import type TextChannel from "../structures/TextChannel";
import type User from "../structures/User";

export interface RawChannel {
    app_permissions?: string;
    application_id?: string | null;
    applied_tags?: Array<string>;
    available_tags?: Array<RawForumTag>;
    bitrate?: number;
    default_auto_archive_duration?: ThreadAutoArchiveDuration;
    default_forum_layout?: ForumLayoutTypes;
    default_reaction_emoji?: {
        emoji_id: string | null;
        emoji_name: string | null;
    } | null;
    default_sort_order?: SortOrderTypes | null;
    default_thread_rate_limit_per_user?: number;
    flags?: number;
    guild_id?: string;
    icon?: string | null;
    icon_emoji?: IconEmoji;
    id: string;
    last_message_id?: string | null;
    last_pin_timestamp?: string | null;
    managed?: boolean;
    member?: RawChannelThreadMember;
    member_count?: number;
    message_count?: number;
    name?: string | null;
    newly_created?: boolean;
    nsfw?: boolean;
    owner_id?: string;
    parent_id?: string | null;
    permission_overwrites?: Array<RawOverwrite>;
    permissions?: string;
    position?: number;
    rate_limit_per_user?: number;
    recipients?: Array<Types.Users.RawUser>;
    rtc_region?: string | null;
    status?: string | null;
    thread_metadata?: RawThreadMetadata;
    topic?: string | null;
    total_message_sent?: number;
    type: ChannelTypes;
    user_limit?: number;
    video_quality_mode?: VideoQualityModes;
    voice_start_time?: number | null;
}
export interface RawGuildChannel extends Required<Pick<RawChannel, "id" | "guild_id" | "parent_id" | "flags">> { name: string; type: GuildChannels }
export interface RawPrivateChannel extends Required<Pick<RawChannel, "id" | "last_message_id" | "recipients" | "flags">>, Pick<RawChannel, "last_pin_timestamp"> { type: ChannelTypes.DM }
// nicks is undocumented, creating a group dm DOES work, and they show in the client, so we're supporting them
export interface RawGroupChannel extends Required<Pick<RawChannel, "id" | "recipients" | "icon" | "owner_id" | "nsfw" | "last_message_id" | "flags">>, Pick<RawChannel, "last_pin_timestamp"> { application_id: string; managed: boolean; name: string; nicks?: Array<Record<"id" | "nick", string>>; type: ChannelTypes.GROUP_DM }
export interface RawTextChannel extends Omit<RawGuildChannel, "type">, Required<Pick<RawChannel, "default_auto_archive_duration" | "last_message_id" | "last_pin_timestamp" | "rate_limit_per_user" | "flags" | "topic" | "nsfw" | "permission_overwrites" | "position">> { type: ChannelTypes.GUILD_TEXT }
export interface RawCategoryChannel extends Omit<RawGuildChannel, "type">, Required<Pick<RawChannel, "permission_overwrites" | "position">> { type: ChannelTypes.GUILD_CATEGORY }
export interface RawAnnouncementChannel extends Omit<RawTextChannel, "type"> { type: ChannelTypes.GUILD_ANNOUNCEMENT }
export interface RawVoiceChannel extends Omit<RawGuildChannel, "type">, Required<Pick<RawChannel, "bitrate" | "user_limit" | "video_quality_mode" | "rtc_region" | "nsfw" | "topic" | "permission_overwrites" | "position" | "last_message_id" | "rate_limit_per_user" | "flags" | "last_pin_timestamp">>, Pick<RawChannel, "status" | "voice_start_time"> { type: ChannelTypes.GUILD_VOICE }
export interface RawStageChannel extends Omit<RawVoiceChannel, "type"> { type: ChannelTypes.GUILD_STAGE_VOICE }
export type RawThreadChannel = RawAnnouncementThreadChannel | RawPublicThreadChannel | RawPrivateThreadChannel;
export interface RawAnnouncementThreadChannel extends Required<Pick<RawChannel, "id" | "guild_id" | "parent_id" | "owner_id" | "last_message_id" | "thread_metadata" | "message_count" | "member_count" | "rate_limit_per_user" | "flags" | "total_message_sent" | "newly_created" | "member">> { name: string; parent_id: string; type: ChannelTypes.ANNOUNCEMENT_THREAD }
export interface RawPublicThreadChannel extends Omit<RawAnnouncementThreadChannel, "type">, Required<Pick<RawChannel, "applied_tags">> { type: ChannelTypes.PUBLIC_THREAD }
export interface RawPrivateThreadChannel extends Omit<RawAnnouncementThreadChannel, "type" | "member"> { member: RawChannel["member"]; type: ChannelTypes.PRIVATE_THREAD }
export interface RawThreadOnlyChannel extends Omit<RawGuildChannel, "type">, Required<Pick<RawChannel, "position" | "topic" | "flags" | "permission_overwrites" | "rate_limit_per_user" | "nsfw" | "available_tags" | "default_reaction_emoji" | "last_message_id" | "default_sort_order" | "default_thread_rate_limit_per_user" | "default_auto_archive_duration" | "default_forum_layout">> { type: ThreadOnlyChannels }
export interface RawForumChannel extends Omit<RawThreadOnlyChannel, "type"> { type: ChannelTypes.GUILD_FORUM }
export interface RawMediaChannel extends Omit<RawThreadOnlyChannel, "type"> { type: ChannelTypes.GUILD_MEDIA }
export interface RawServerHubChannel extends Omit<RawGuildChannel, "type">, Required<Pick<RawChannel, "permission_overwrites" | "position">> { type: ChannelTypes.GUILD_SERVER_HUB }

export interface PartialChannel extends Pick<RawChannel, "id" | "name" | "type"> {}
export interface RawInteractionResolvedChannel extends Omit<Required<Pick<RawChannel, "id" | "type">>, "name">, Pick<RawChannel, "name" | "permissions" | "app_permissions" | "last_message_id" | "last_pin_timestamp" | "nsfw" | "parent_id" | "guild_id" | "flags" | "rate_limit_per_user" | "topic" | "position" | "thread_metadata"> { name: string | null }

export interface RawOverwrite {
    allow: string;
    deny: string;
    id: string;
    type: OverwriteTypes;
}

export interface Overwrite {
    allow: string | bigint;
    deny: string | bigint;
    id: string;
    type: OverwriteTypes;
}

export interface OverwriteOptions {
    /** The permissions to allow. */
    allow?: string | bigint | null;
    /** The permissions to deny. */
    deny?: string | bigint | null;
    /** The ID of the user or role to apply the permissions to. */
    id: string;
    /** `0` for role, `1` for user. */
    type: OverwriteTypes;
}

export interface RawThreadMetadata {
    archive_timestamp: string;
    archived: boolean;
    auto_archive_duration: ThreadAutoArchiveDuration;
    create_timestamp?: string | null;
    invitable?: boolean;
    locked: boolean;
}

export interface RawThreadMember {
    flags: number;
    id: string;
    join_timestamp: string;
    member?: Types.Guilds.RawMember;
    user_id: string;
}
export type RawChannelThreadMember = Pick<RawThreadMember, "flags" | "join_timestamp">;

export interface ThreadMember extends UncachedThreadMember {
    /** The flags for this thread member. Used for notifications. */
    flags: number;
    /** The time at which this member joined the thread. */
    joinTimestamp: Date;
    /** The guild member associated with this thread member, if fetched with `withMember` set to true. */
    member?: Member;
}

export interface GetThreadMembersOptions {
    /** Get members after this member id. */
    after?: string;
    /** The maximum number of thread members returned, defaults to 100. */
    limit?: number;
    /** If the results should include a `member` object. This also enables pagination. */
    withMember?: boolean;
}

export type ThreadSearchSortBy = "relevance" | "creation_time" | "last_message_time" | "archive_time";
export type ThreadSearchSortOrder = "asc" | "desc";
export type ThreadSearchTagSetting = "match_all" | "match_some";

export interface SearchThreadsOptions {
    /** Include archived threads. */
    archived?: boolean;
    /** The maximum number of threads to return. */
    limit?: number;
    /** Search threads before this thread ID. */
    maxID?: string;
    /** Search threads after this thread ID. */
    minID?: string;
    /** The thread name to search for. */
    name?: string;
    /** The offset into the search results. */
    offset?: number;
    /** The matching tolerance for the name query. */
    slop?: number;
    /** The field to sort by. */
    sortBy?: ThreadSearchSortBy;
    /** The sort order. */
    sortOrder?: ThreadSearchSortOrder;
    /** Restrict results to threads with these forum/media tags. */
    tag?: string | Array<string>;
    /** Whether all or any provided tags should match. */
    tagSetting?: ThreadSearchTagSetting;
}

export interface RawThreadSearchResults {
    first_messages?: Array<RawMessage>;
    has_more: boolean;
    members?: Array<RawThreadMember>;
    threads: Array<RawThreadChannel>;
    total_results: number;
}

export interface ThreadSearchResults<T extends AnyThreadChannel = AnyThreadChannel> {
    /** The first message for each returned thread, if included. */
    firstMessages?: Array<Message<T>>;
    /** Whether there are potentially additional threads that could be returned on a subsequent call. */
    hasMore: boolean;
    /** Thread members for returned threads, if included. */
    members?: Array<ThreadMember>;
    /** The resulting threads. */
    threads: Array<T>;
    /** The total number of results that match the query. */
    totalResults: number;
}

export interface UncachedThreadMember {
    /** The ID of the thread this member is for. */
    id: string;
    /** The ID of the associated user. */
    userID: string;
}

export interface GatewayThreadMember {
    flags: number;
    joinTimestamp: Date;
}
export interface EditGroupDMOptions {
    /** [Group DM] The icon of the channel. */
    icon?: string | Buffer;
    /** The name of the channel. */
    name?: string;
}

export interface EditGuildChannelOptions {
    /** [Forum Thread] The ID of the forum available tags applied on the channel. A maximum of 5 can be applied. */
    appliedTags?: Array<string>;
    /** [Thread] If the thread is archived. */
    archived?: boolean;
    /** [Thread] The duration after which the thread will be archived. */
    autoArchiveDuration?: ThreadAutoArchiveDuration;
    /** [Forum] The {@link Types/Channels.ForumTag | tags} available in the channel. A maximum of 20 can be present. */
    availableTags?: Array<Omit<ForumTag, "id"> & {
        /** The ID of this tag. Omit if you want to create a new tag. */
        id?: string;
    }>;
    /** [Stage, Voice] The bitrate of the channel. Minimum 8000. */
    bitrate?: number | null;
    /** [Announcement, Text] The default auto archive duration for threads made in this channel. */
    defaultAutoArchiveDuration?: ThreadAutoArchiveDuration | null;
    /** [Forum] The default forum layout used to display threads. */
    defaultForumLayout?: ForumLayoutTypes;
    /** [Forum] The default reaction emoji for threads. */
    defaultReactionEmoji?: ForumEmoji | null;
    /** [Forum] The default sort order mode used to sort forum threads. */
    defaultSortOrder?: SortOrderTypes;
    /** [Text, Forum] The default reaction emoji for threads. */
    defaultThreadRateLimitPerUser?: number;
    /** [Forum, Forum Thread] The {@link Constants.ChannelFlags | Channel Flags} to set on the channel. */
    flags?: number;
    /** [Private Thread] If non-moderators can add other non-moderators to the thread. */
    invitable?: boolean;
    /** [Thread] If the thread should be locked. */
    locked?: boolean;
    /** The name of the channel. */
    name?: string;
    /** [Announcement, Text, Voice] If the channel is age gated. */
    nsfw?: string | null;
    /** [Announcement, Forum, Text, Voice] The id of the parent category channel. */
    parentID?: string | null;
    /** Channel or category specific permissions. */
    permissionOverwrites?: Array<OverwriteOptions> | null;
    /** The position of the channel in the channel list. */
    position?: number | null;
    /** [Forum, Text, Thread] The seconds between sending messages for users. Between 0 and 21600. */
    rateLimitPerUser?: number | null;
    /** The reason to be displayed in the audit log. */
    reason?: string;
    /** [Stage, Voice] The voice region id of the channel, null for automatic. */
    rtcRegion?: string | null;
    /** [Announcement, Forum, Text, Voice] The topic of the channel. In forum channels, this is the `Guidelines` section. */
    topic?: string | null;
    /** [Announcement, Text] Provide the opposite type to convert the channel. */
    type?: ChannelTypes.GUILD_TEXT | ChannelTypes.GUILD_ANNOUNCEMENT;
    /** [Voice] The maximum amount of users in the channel. `0` is unlimited, values range 1-99. */
    userLimit?: number | null;
    /** [Voice] The [video quality mode](https://discord.com/developers/docs/resources/channel#channel-object-video-quality-modes) of the channel. */
    videoQualityMode?: VideoQualityModes | null;
}

export interface EditChannelOptions extends EditGroupDMOptions, EditGuildChannelOptions {}
export interface EditAnyGuildChannelOptions extends Pick<EditGuildChannelOptions, "name" | "position" | "permissionOverwrites" | "reason"> {}
export interface EditTextChannelOptions extends EditAnyGuildChannelOptions, Pick<EditGuildChannelOptions, "topic" | "nsfw" | "rateLimitPerUser" | "parentID" | "defaultAutoArchiveDuration"> { type?: ChannelTypes.GUILD_ANNOUNCEMENT }
export interface EditAnnouncementChannelOptions extends Omit<EditTextChannelOptions, "rateLimitPerUser" | "type"> { type?: ChannelTypes.GUILD_TEXT }
export interface EditVoiceChannelOptions extends EditAnyGuildChannelOptions, Pick<EditGuildChannelOptions, "nsfw" | "bitrate" | "userLimit" | "parentID" | "rtcRegion" | "videoQualityMode"> {}
export interface EditStageChannelOptions extends EditAnyGuildChannelOptions, Pick<EditGuildChannelOptions, "bitrate" | "rtcRegion"> {}
export interface EditThreadChannelOptions extends EditPublicThreadChannelOptions, EditPrivateThreadChannelOptions {}
export interface EditPublicThreadChannelOptions extends Pick<EditGuildChannelOptions, "name" | "archived" | "autoArchiveDuration" | "locked" | "rateLimitPerUser" | "flags" | "appliedTags"> {}
export interface EditPrivateThreadChannelOptions extends EditPublicThreadChannelOptions, Pick<EditGuildChannelOptions, "invitable"> {}
export interface EditForumChannelOptions extends EditAnyGuildChannelOptions, Pick<EditGuildChannelOptions, "availableTags" | "defaultReactionEmoji" | "defaultSortOrder" | "defaultThreadRateLimitPerUser" | "flags" | "nsfw" | "rateLimitPerUser" | "topic" | "defaultForumLayout"> {}
export interface EditMediaChannelOptions extends EditAnyGuildChannelOptions, Pick<EditGuildChannelOptions, "availableTags" | "defaultReactionEmoji" | "defaultSortOrder" | "defaultThreadRateLimitPerUser" | "flags" | "nsfw" | "rateLimitPerUser" | "topic"> {}

/* eslint-disable @typescript-eslint/member-ordering */
export interface EditChannelOptionsMap {
    [ChannelTypes.GUILD_TEXT]: EditTextChannelOptions;
    [ChannelTypes.DM]: never;
    [ChannelTypes.GUILD_VOICE]: EditVoiceChannelOptions;
    [ChannelTypes.GROUP_DM]: EditGroupDMOptions;
    [ChannelTypes.GUILD_CATEGORY]: EditAnyGuildChannelOptions;
    [ChannelTypes.GUILD_ANNOUNCEMENT]: EditAnnouncementChannelOptions;
    [ChannelTypes.ANNOUNCEMENT_THREAD]: EditPublicThreadChannelOptions;
    [ChannelTypes.PUBLIC_THREAD]: EditPublicThreadChannelOptions;
    [ChannelTypes.PRIVATE_THREAD]: EditPrivateThreadChannelOptions;
    [ChannelTypes.GUILD_STAGE_VOICE]: EditStageChannelOptions;
    [ChannelTypes.GUILD_DIRECTORY]: never;
    [ChannelTypes.GUILD_FORUM]: EditForumChannelOptions;
    [ChannelTypes.GUILD_MEDIA]: EditMediaChannelOptions;
    [ChannelTypes.GUILD_SERVER_HUB]: EditAnyGuildChannelOptions;
}
/* eslint-enable @typescript-eslint/member-ordering */

export interface AddGroupRecipientOptions {
    /** The access token of the user to add. */
    accessToken: string;
    /** The nickname of the user to add. */
    nick?: string;
    /** The id of the user to add. */
    userID: string;
}

// make sure to add to ExecuteWebhookOptions & InteractionContent
export interface CreateMessageOptions {
    /** An object that specifies the allowed mentions in this message. */
    allowedMentions?: AllowedMentions;
    /** An array of [partial attachments](https://discord.com/developers/docs/resources/channel#attachment-object) related to the sent files. */
    attachments?: Array<MessageAttachment>;
    /** An array of [components](https://discord.com/developers/docs/interactions/message-components) to send. `snake_case` keys should be converted to `camelCase`, or passed through {@link Util.rawMessageComponents | Util#rawMessageComponents}. Note that the {@link Constants~MessageFlags.IS_COMPONENTS_V2 | IS_COMPONENTS_V2} flag must be provided to use any of the v2 components, and with this enabled `content`, `embeds`, and `stickerIDs` cannot be used. */
    components?: Array<MessageComponent>;
    /** The content of the message. */
    content?: string;
    /** An array of [embeds](https://discord.com/developers/docs/resources/channel#embed-object) to send. `snake_case` keys should be converted to `camelCase`, or passed through {@link Util.rawEmbeds | Util#rawEmbeds}. */
    embeds?: Array<EmbedOptions>;
    /** If Discord should enforce the unique nonce. This prevents duplicate messages being sent within a few minutes. */
    enforceNonce?: boolean;
    /** The files to send. */
    files?: Array<Types.RequestHandler.File>;
    /** The {@link Constants.MessageFlags | Message Flags} to send with the message. */
    flags?: number;
    /** Reply to a message. */
    messageReference?: MessageReference;
    /** A unique number or string used to dedupe this message. `enforceNonce` must be set to true for Discord to dedupe message sends. */
    nonce?: string | number;
    /**
     * A poll to send. Messages with a poll cannot be edited.
     * @note As of [4/18/24](https://github.com/discord/discord-api-docs/pull/6746#issuecomment-2064810908), `attachments` cannot be sent with polls.
     */
    poll?: MessagePollOptions;
    /** The IDs of up to 3 stickers from the current guild to send. */
    stickerIDs?: Array<string>;
    /** If the message should be spoken aloud. */
    tts?: boolean;
}

export interface EmbedOptionsBase {
    color?: number;
    description?: string;
    timestamp?: string;
    title?: string;
    url?: string;
}

export interface RawEmbedOptions extends EmbedOptionsBase {
    author?: RawEmbedAuthorOptions;
    fields?: Array<EmbedField>;
    footer?: RawEmbedFooterOptions;
    image?: EmbedImageOptions;
    thumbnail?: EmbedImageOptions;
}

export interface EmbedOptions extends EmbedOptionsBase {
    author?: EmbedAuthorOptions;
    fields?: Array<EmbedField>;
    footer?: EmbedFooterOptions;
    image?: EmbedImageOptions;
    thumbnail?: EmbedImageOptions;
}

export interface EmbedBase extends EmbedOptionsBase {
    type?: EmbedType;
}

export interface RawEmbed extends EmbedBase {
    /** The audio of the embed. Present on `audio` type embeds. */
    audio?: RawEmbedAudio;
    author?: RawEmbedAuthor;
    /** The components that make up the embed. Only present on `components` type embeds. */
    components?: Array<RawContainerComponent>;
    fields?: Array<EmbedField>;
    /** The {@link Constants.EmbedFlags | Embed Flags} for the embed. */
    flags?: number;
    footer?: RawEmbedFooter;
    image?: RawEmbedImage;
    provider?: EmbedProvider;
    thumbnail?: RawEmbedImage;
    video?: RawEmbedVideo;
}

export interface Embed extends EmbedBase {
    /** The audio of the embed. Present on `audio` type embeds. */
    audio?: EmbedAudio;
    author?: EmbedAuthor;
    /** The components that make up the embed. Only present on `components` type embeds. */
    components?: Array<ContainerComponent>;
    fields?: Array<EmbedField>;
    /** The {@link Constants.EmbedFlags | Embed Flags} for the embed. */
    flags?: number;
    footer?: EmbedFooter;
    image?: EmbedImage;
    provider?: EmbedProvider;
    thumbnail?: EmbedImage;
    video?: EmbedVideo;
}

export type EmbedType = "rich" | "image" | "video" | "audio" | "gifv" | "article" | "link" | "poll_result" | "components";

export interface EmbedAuthorBase {
    name: string;
    url?: string;
}

export interface RawEmbedAuthor extends EmbedAuthorBase {
    icon_url?: string;
    proxy_icon_url?: string;
}

export interface EmbedAuthor extends EmbedAuthorOptions {
    iconURL?: string;
    proxyIconURL?: string;
}

export interface RawEmbedAuthorOptions extends EmbedAuthorBase {
    icon_url?: string;
}

export interface EmbedAuthorOptions extends EmbedAuthorBase {
    iconURL?: string;
}

export interface EmbedFooterBase {
    text: string;
}

export interface RawEmbedFooterOptions extends EmbedFooterBase {
    icon_url?: string;
}

export interface EmbedFooterOptions extends EmbedFooterBase {
    iconURL?: string;
}

export interface RawEmbedFooter extends EmbedFooterBase {
    /** The {@link Constants~EmbedMediaFlags | Embed Media Flags} for the media. */
    flags?: number;
    icon_url?: string;
    proxy_icon_url?: string;
}

export interface EmbedFooter extends EmbedFooterOptions {
    /** The {@link Constants~EmbedMediaFlags | Embed Media Flags} for the media. */
    flags?: number;
    iconURL?: string;
    proxyIconURL?: string;
}

export interface EmbedImageBase {
    height?: number;
    width?: number;
}

export interface RawEmbedImage extends EmbedImageBase, EmbedImageOptions {
    /** The {@link Constants~EmbedMediaFlags | Embed Media Flags} for the media. */
    flags?: number;
    proxy_url?: string;
}

export interface EmbedImage extends EmbedImageBase, EmbedImageOptions {
    /** The {@link Constants~EmbedMediaFlags | Embed Media Flags} for the media. */
    flags?: number;
    proxyURL?: string;
}

export interface EmbedImageOptions {
    url: string;
}

export interface EmbedField {
    inline?: boolean;
    name: string;
    value: string;
}

export interface EmbedVideoBase {
    height?: number;
    url?: string;
    width?: number;
}

export interface RawEmbedVideo extends EmbedVideoBase {
    proxy_url?: string;
}

export interface EmbedVideo extends EmbedVideoBase {
    proxyURL?: string;
}

export interface EmbedAudioBase {
    description?: string;
    url?: string;
}

export interface RawEmbedAudio extends EmbedAudioBase {
    content_type?: string;
    proxy_url?: string;
}

export interface EmbedAudio extends EmbedAudioBase {
    /** The [media type](https://en.wikipedia.org/wiki/Media_type) of the audio. */
    contentType?: string;
    proxyURL?: string;
}

export interface EmbedProvider {
    name?: string;
    url?: string;
}

export interface AllowedMentions {
    /** If `@everyone`/`@here` mentions should be allowed. */
    everyone?: boolean;
    /** If the replied user (`messageReference`) should be mentioned. */
    repliedUser?: boolean;
    /** An array of role ids that are allowed to be mentioned, or a boolean value to allow all or none. */
    roles?: boolean | Array<string>;
    /** An array of user ids that are allowed to be mentioned, or a boolean value to allow all or none. */
    users?: boolean | Array<string>;
}

export interface MessageReference {
    /** The ID of the channel the replied message is in. */
    channelID?: string;
    /** If creating the message should fail if the message to reply to does not exist. */
    failIfNotExists?: boolean;
    /** The ID of the guild the replied message is in. */
    guildID?: string;
    /** The ID of the message to reply to. */
    messageID?: string;
    /** Determines how associated data is populated. `FORWARD` can only be used for basic messages. {@link Constants~MessageTypes.DEFAULT | DEFAULT}, {@link Constants~MessageTypes.REPLY | REPLY}, {@link Constants~MessageTypes.CONTEXT_MENU_COMMAND | CONTEXT_MENU_COMMAND}, {@link Constants~MessageTypes.DEFAULT | DEFAULT} */
    type?: MessageReferenceType;
}

export interface RawAttachment {
    application?: Types.Applications.RESTApplication;
    clip_created_at?: string;
    clip_participants?: Array<Types.Users.RawUser>;
    content_type?: string;
    description?: string;
    duration_secs?: number;
    ephemeral?: boolean;
    filename: string;
    flags?: number;
    height?: number;
    id: string;
    placeholder?: string;
    placeholder_version?: number;
    proxy_url: string;
    size: number;
    title?: string;
    url: string;
    waveform?: string;
    width?: number;
}

export interface RawMessageAttachment extends Partial<Pick<RawAttachment, "description" | "duration_secs" | "filename" | "title" | "waveform">> {
    id?: string | number;
    is_spoiler?: boolean;
}

export interface MessageAttachment extends Partial<Pick<RawAttachment, "description" | "filename" | "title" | "waveform">> {
    /** The duration of the audio or video file. Required for voice messages. */
    durationSecs?: number;
    /** The id of the attachment to edit, or the index of `files` to reference. */
    id?: string | number;
    /** If the attachment should be marked as a spoiler. */
    isSpoiler?: boolean;
}

export interface RawAllowedMentions {
    parse: Array<"everyone" | "roles" | "users">;
    replied_user?: boolean;
    roles?: Array<string>;
    users?: Array<string>;
}

export interface RawMessage {
    activity?: MessageActivity;
    actor?: Types.Users.RawUser;
    application?: Types.Applications.RawPartialApplication;
    application_id?: string;
    attachments: Array<RawAttachment>;
    author: Types.Users.RawUser; // this can be an invalid user if `webhook_id` is set
    call?: RawCall;
    channel_id: string;
    components?: Array<RawMessageComponent>;
    content: string;
    edited_timestamp: string | null;
    embeds: Array<RawEmbed>;
    flags?: number;
    guild_id?: string;
    id: string;
    /** @deprecated */
    interaction?: RawMessageInteraction;
    interaction_metadata?: RawMessageInteractionMetadata;
    member?: Types.Guilds.RawMember;
    mention_channels?: Array<ChannelMention>;
    mention_everyone: boolean;
    mention_roles: Array<string>;
    mentions: Array<Types.Users.RawUserWithMember>;
    message_reference?: RawMessageReference;
    message_snapshots?: Array<RawMessageSnapshot>;
    nonce?: number | string;
    pinned: boolean;
    poll?: RawPoll;
    position?: number;
    reactions?: Array<RawMessageReaction>;
    referenced_message?: RawMessage | null;
    role_subscription_data?: RawRoleSubscriptionData;
    // stickers exists, but is deprecated
    sticker_items?: Array<StickerItem>;
    thread?: RawAnnouncementThreadChannel | RawPublicThreadChannel | RawPrivateThreadChannel;
    timestamp: string;
    tts: boolean;
    type: MessageTypes;
    webhook_id?: string;
}

export interface RawSoundboard {
    available: boolean;
    emoji_id: string | null;
    emoji_name: string | null;
    guild_id?: string;
    name: string;
    sound_id: string;
    user?: Types.Users.RawUser;
    volume: number;
}

export interface RawCall {
    ended_timestamp?: string | null;
    participants: Array<string>;
}

export interface Call {
    endedTimestamp: Date | null;
    participants: Array<string>;
}

export interface ChannelMention {
    guild_id: string;
    id: string;
    name: string;
    type: ChannelTypes;
}

export interface MessageReactionCountDetails {
    burst: number;
    normal: number;
}

export interface RawMessageReaction {
    burst_colors: Array<string>;
    count: number;
    count_details: MessageReactionCountDetails;
    emoji: Types.Guilds.PartialEmoji;
    me: boolean;
    me_burst: boolean;
}

export interface MessageReaction {
    burstColors: Array<string>;
    count: number;
    countDetails: MessageReactionCountDetails;
    emoji: Types.Guilds.PartialEmoji;
    me: boolean;
    meBurst: boolean;
}

export interface MessageActivity {
    party_id?: string;
    type: MessageActivityTypes;
}

export interface RawMessageReference {
    channel_id: string;
    fail_if_not_exists: boolean;
    guild_id: string;
    message_id: string;
    type?: MessageReferenceType;
}

export interface RawMessageInteraction {
    id: string;
    member?: Types.Guilds.RawMember;
    name: string;
    type: InteractionTypes;
    user: Types.Users.RawUser;
}

/** @deprecated */
export interface MessageInteraction {
    id: string;
    member?: Member;
    name: string;
    type: InteractionTypes;
    user: User;
}

export interface RawMessageInteractionMetadata {
    authorizing_integration_owners: Types.Interactions.AuthorizingIntegrationOwners;
    id: string;
    interacted_message_id?: string;
    name?: string;
    original_response_message_id?: string;
    target_message_id?: string;
    target_user?: Types.Users.RawUser;
    triggering_interaction_metadata?: Omit<RawMessageInteractionMetadata, "triggering_interaction_metadata">;
    type: InteractionTypes;
    user: Types.Users.RawUser;
}

export interface MessageInteractionMetadata {
    /** Details about the authorizing user or server for the installation(s) relevant to the interaction. See [Discord's docs](https://discord.com/developers/docs/interactions/receiving-and-responding#interaction-object-authorizing-integration-owners-object) for more information. */
    authorizingIntegrationOwners: Types.Interactions.AuthorizingIntegrationOwners;
    id: string;
    /** The ID of the message that contained interactive component, present only on messages created from component interactions. */
    interactedMessageID?: string;
    /** Name of the command, including subcommands and subcommand groups, present only on messages created from application command interactions. */
    name?: string;
    /** The ID of the original response message, present only on follow-up messages. */
    originalResponseMessageID?: string;
    /** The message the command was run on, present only on messages created from application command interactions. */
    targetMessageID?: string;
    /** The user the command was run on, present only on messages created from application command interactions. */
    targetUser?: User;
    /** Metadata for the interaction that was used to open the modal, present only on modal submit interactions. */
    triggeringInteractionMetadata?: Omit<MessageInteractionMetadata, "triggeringInteractionMetadata" | "name">;
    type: InteractionTypes;
    /** The user that triggered the reaction. */
    user: User;
}

export interface ApplicationCommandMessageInteractionMetadata extends Omit<MessageInteractionMetadata, "triggeringInteractionMetadata" | "name" | "interactedMessageID" | "type">, Required<Pick<MessageInteractionMetadata, "name">> {
    type: InteractionTypes.APPLICATION_COMMAND;
}

export interface ComponentMessageInteractionMetadata extends Omit<MessageInteractionMetadata, "triggeringInteractionMetadata" | "name" | "interactedMessageID" | "targetMessageID" | "targetUser" | "type">, Required<Pick<MessageInteractionMetadata, "interactedMessageID">> {
    type: InteractionTypes.MESSAGE_COMPONENT;
}

export interface ModalSubmitMessageInteractionMetadata extends Omit<MessageInteractionMetadata, "triggeringInteractionMetadata" | "name" | "interactedMessageID" | "targetMessageID" | "targetUser" | "type"> {
    triggeringInteractionMetadata: ApplicationCommandMessageInteractionMetadata | ComponentMessageInteractionMetadata;
    type: InteractionTypes.MODAL_SUBMIT;
}

export type AnyMessageInteractionMetadata = ApplicationCommandMessageInteractionMetadata | ComponentMessageInteractionMetadata | ModalSubmitMessageInteractionMetadata;

export interface StickerItem {
    format_type: StickerFormatTypes;
    id: string;
    name: string;
}

export type NotImplementedChannels = typeof NotImplementedChannelTypes[number];
export type ImplementedChannels = typeof ImplementedChannelTypes[number];
export type GuildChannels = typeof GuildChannelTypes[number];
export type ThreadChannels = typeof ThreadChannelTypes[number];
export type GuildChannelsWithoutThreads = typeof GuildChannelsWithoutThreadsTypes[number];
export type PrivateChannels = typeof PrivateChannelTypes[number];
export type EditableChannels = typeof EditableChannelTypes[number];
export type TextableChannels = typeof TextableChannelTypes[number];
export type TextableGuildChannels = typeof TextableGuildChannelTypes[number];
export type TextableChannelsWithoutThreads = typeof TextableChannelsWithoutThreadsTypes[number];
export type TextableGuildChannelsWithoutThreads = typeof TextableGuildChannelsWithoutThreadsTypes[number];
export type VoiceChannels = typeof VoiceChannelTypes[number];
export type GuildInviteChannels = typeof GuildInviteChannelTypes[number];
export type DMInviteChannels = typeof DMInviteChannelTypes[number];
export type InviteChannels = typeof InviteChannelTypes[number];
export type InteractionChannels = typeof InteractionChannelTypes[number];
export type ThreadOnlyChannels = typeof ThreadOnlyChannelTypes[number];

export type AnyChannel = ChannelTypeMap[ChannelTypes];
export type AnyNotImplementedChannel = ChannelTypeMap[NotImplementedChannels];
export type AnyImplementedChannel = ChannelTypeMap[ImplementedChannels];
export type AnyGuildChannel = ChannelTypeMap[GuildChannels];
export type AnyThreadChannel = ChannelTypeMap[ThreadChannels];
export type AnyGuildChannelWithoutThreads = ChannelTypeMap[GuildChannelsWithoutThreads];
export type AnyPrivateChannel = ChannelTypeMap[PrivateChannels];
export type AnyEditableChannel = ChannelTypeMap[EditableChannels];
export type AnyTextableChannel = ChannelTypeMap[TextableChannels];
export type AnyTextableGuildChannel = ChannelTypeMap[TextableGuildChannels];
export type AnyTextableChannelWithoutThreads = ChannelTypeMap[TextableChannelsWithoutThreads];
export type AnyTextableGuildChannelWithoutThreads = ChannelTypeMap[TextableGuildChannelsWithoutThreads];
export type AnyVoiceChannel = ChannelTypeMap[VoiceChannels];
export type AnyGuildInviteChannel = ChannelTypeMap[GuildInviteChannels];
export type AnyDMInviteChannel = ChannelTypeMap[DMInviteChannels];
export type AnyInviteChannel = ChannelTypeMap[InviteChannels];
export type AnyInteractionChannel = ChannelTypeMap[InteractionChannels];
export type AnyThreadOnlyChannel = ChannelTypeMap[ThreadOnlyChannels];

export interface PartialInviteChannel {
    id: string;
    name: string | null;
    recipients?: Array<Record<"username", string>>;
    type: InviteChannels;
}

export interface PartialGuildInviteChannel extends Omit<PartialInviteChannel, "name" | "type" | "recipients"> {
    name: string;
    type: GuildInviteChannels;
}

export interface PartialDMInviteChannel extends Omit<PartialInviteChannel, "type"> {
    type: DMInviteChannels;
}

export type PossiblyUncachedInvite = Invite | UncachedInvite;
export interface UncachedInvite {
    channel?: AnyInviteChannel | Types.Shared.Uncached;
    code: string;
    guild?: Guild | Types.Shared.Uncached;
}

export interface GetChannelMessagesOptions<T extends AnyTextableChannel | Types.Shared.Uncached = AnyTextableChannel | Types.Shared.Uncached> {
    /** Get messages after this message ID. IDs don't need to be valid, an ID can be generated for any timestamp via {@link Base.generateID | Base#generateID}. */
    after?: string;
    /** Get messages around this message ID. IDs don't need to be valid, an ID can be generated for any timestamp via {@link Base.generateID | Base#generateID}. */
    around?: string;
    /** Get messages before this message ID. IDs don't need to be valid, an ID can be generated for any timestamp via {@link Base.generateID | Base#generateID}. */
    before?: string;
    /** The maximum amount of messages to get. Defaults to 100. Use Infinity if you wish to get as many messages as possible. */
    limit?: number;
    /**
     * A function used to reject certain messages. If `"break"` is returned, further iteration of messages will stop and the previously allowed messages will be returned.
     * @param message The message to filter.
     */
    filter?(message: Message<T>): boolean | "break" | PromiseLike<boolean | "break">;
}

export interface GetChannelMessagesIteratorOptions<T extends AnyTextableChannel | Types.Shared.Uncached = AnyTextableChannel | Types.Shared.Uncached> {
    /** Get messages after this message ID. IDs don't need to be valid, an ID can be generated for any timestamp via {@link Base.generateID | Base#generateID}. */
    after?: string;
    /** Get messages before this message ID. IDs don't need to be valid, an ID can be generated for any timestamp via {@link Base.generateID | Base#generateID}. */
    before?: string;
    /** The maximum amount of messages to get. Defaults to 100. Use Infinity if you wish to get as many messages as possible. */
    limit?: number;
    /**
     * A function used to reject certain messages. If `"break"` is returned, the iterator will immediately exit and yield the previously allowed messages.
     * @param message The message to filter.
     */
    filter?(message: Message<T>): boolean | "break" | PromiseLike<boolean | "break">;
}

export interface GetChannelPinsOptions<T extends AnyTextableChannel | Types.Shared.Uncached = AnyTextableChannel | Types.Shared.Uncached> {
    /** Get messages pinned before this ISO8601 timestamp. */
    before?: string;
    /** The maximum amount of pins to get. Defaults to 50. Use Infinity if you wish to get as many pins as possible. */
    limit?: number;
    /**
     * A function used to reject certain pins. If `"break"` is returned, further iteration of pins will stop and the previously allowed pins will be returned.
     * @param pin The pin to filter.
     */
    filter?(pin: MessagePin<T>): boolean | "break" | PromiseLike<boolean | "break">;
}

export interface GetChannelPinsIteratorOptions<T extends AnyTextableChannel | Types.Shared.Uncached = AnyTextableChannel | Types.Shared.Uncached> {
    /** Get messages pinned before this ISO8601 timestamp. */
    before?: string;
    /** The maximum amount of pins to get. Defaults to 50. Use Infinity if you wish to get as many pins as possible. */
    limit?: number;
    /**
     * A function used to reject certain pins. If `"break"` is returned, the iterator will immediately exit and yield the previously allowed pins.
     * @param pin The pin to filter.
     */
    filter?(pin: MessagePin<T>): boolean | "break" | PromiseLike<boolean | "break">;
}

export interface RawMessagePin {
    message: RawMessage;
    pinned_at: string;
}

export interface RawMessagePinsResponse {
    has_more: boolean;
    items: Array<RawMessagePin>;
}

export interface MessagePin<T extends AnyTextableChannel | Types.Shared.Uncached = AnyTextableChannel | Types.Shared.Uncached> {
    /** The pinned message. */
    message: Message<T>;
    /** The timestamp this message was pinned at. */
    pinnedTimestamp: Date;
}

export interface MessagePinsIterator<T extends AnyTextableChannel | Types.Shared.Uncached = AnyTextableChannel | Types.Shared.Uncached> extends AsyncIterable<Array<MessagePin<T>>> {
    /** The most recent "last" pin timestamp seen by the iterator, used for future requests. */
    lastPinTimestamp?: string;
    /** The current limit of remaining pins to get. */
    limit: number;
}

export interface MessagesIterator<T extends AnyTextableChannel | Types.Shared.Uncached = AnyTextableChannel | Types.Shared.Uncached> extends AsyncIterable<Array<Message<T>>> {
    /** The most recent "last" message seen by the iterator, used for future requests. */
    lastMessage?: string;
    /** The current limit of remaining messages to get. */
    limit: number;
}

export interface GetReactionsOptions {
    /** The ID of the user to get reactions after. */
    after?: string;
    /** The maximum amount of reactions to get. Defaults to 100. Use Infinity if you wish to get as many reactions as possible. */
    limit?: number;
    /** The type of reactions to get. Defaults to normal. */
    type?: ReactionType;
}

export interface SendSoundboardSoundOptions {
    /** The ID of the soundboard sound to send. */
    soundID: string;
    /** The ID of the guild the soundboard sound is from. */
    sourceGuildID?: string;
}

export interface EditMessageOptions extends Types.Shared.Nullable<Pick<CreateMessageOptions, "content" | "embeds" | "allowedMentions" | "components" | "attachments" | "files" | "flags">> {}

export interface EditPermissionOptions {
    /** The permissions to allow. */
    allow?: bigint | string;
    /** The permissions to deny. */
    deny?: bigint | string;
    /** The reason for editing the permission. */
    reason?: string;
    /** The type of the permission overwrite. */
    type: OverwriteTypes;
}

export interface RawFollowedChannel {
    channel_id: string;
    webhook_id: string;
}

export interface FollowedChannel {
    channelID: string;
    webhookID: string;
}

export interface StartThreadFromMessageOptions {
    /** The duration of no activity after which this thread will be automatically archived. */
    autoArchiveDuration?: ThreadAutoArchiveDuration;
    /** The name of the thread. */
    name: string;
    /** The amount of seconds a user has to wait before sending another message. */
    rateLimitPerUser?: number | null;
    /** The reason for creating the thread. */
    reason?: string;
}

export interface StartThreadWithoutMessageOptions extends StartThreadFromMessageOptions {
    /** [Private Thread Only] If non-moderators can add other non-moderators to the thread. */
    invitable?: boolean;
    /** The type of thread to create. */
    type: ThreadChannels;
}

export interface StartThreadInThreadOnlyChannelOptions extends StartThreadFromMessageOptions {
    /** [Forum Channel Only] The IDs of up to 5 tags from the forum to apply to the thread. */
    appliedTags?: Array<string>;
    /** The message to start the thread with. */
    message: ThreadOnlyChannelThreadStarterMessageOptions;
}

export type ThreadOnlyChannelThreadStarterMessageOptions = Pick<CreateMessageOptions, "content" | "embeds" | "allowedMentions" | "components" | "stickerIDs" | "attachments" | "flags" | "files">;

export interface GetArchivedThreadsOptions {
    /** A **timestamp** to get threads before. */
    before?: string;
    /** The maximum amount of threads to get. */
    limit?: number;
}

export interface RawArchivedThreads<T extends RawAnnouncementThreadChannel | RawPublicThreadChannel | RawPrivateThreadChannel> {
    has_more: boolean;
    members: Array<RawThreadMember>;
    threads: Array<T>;
}

export interface ArchivedThreads<T extends AnnouncementThreadChannel | PublicThreadChannel | PrivateThreadChannel> {
    hasMore: boolean;
    members: Array<ThreadMember>;
    threads: Array<T>;
}

export interface ThreadMetadata {
    archived: boolean;
    archiveTimestamp: Date;
    autoArchiveDuration: ThreadAutoArchiveDuration;
    createTimestamp: Date | null;
    locked: boolean;
}

export interface PrivateThreadMetadata extends ThreadMetadata {
    invitable: boolean;
}

export interface RawForumTag {
    emoji_id: string | null;
    emoji_name: string | null;
    id: string;
    moderated: boolean;
    name: string;
}

export interface ForumTag {
    /** The emoji for this tag. */
    emoji: ForumEmoji | null;
    /** The ID of this tag. */
    id: string;
    /** If this tag can only be used by moderators. */
    moderated: boolean;
    /** The name of this tag. */
    name: string;
}

export interface ForumEmoji {
    /** The ID of this emoji if custom, null otherwise. */
    id: string | null;
    /** The unicode codepoint of this emoji if default, null otherwise. */
    name: string | null;
}

export type PossiblyUncachedMessage = Message | UncachedEventMessage;
export type PossiblyUncachedThread = AnyThreadChannel | UncachedEventThread;
export type MinimalPossiblyUncachedThread = AnyThreadChannel | MinimalPossiblyUncachedEventThread;

export interface UncachedEventMessage extends Types.Shared.Uncached {
    channel: AnyTextableChannel | Types.Shared.Uncached;
    channelID: string;
    guild?: Guild;
    guildID?: string;
}

export interface UncachedEventThread extends Pick<AnyThreadChannel, "type">, Types.Shared.Uncached {
    guild?: Guild;
    guildID?: string;
    parent?: ThreadParentChannel | Types.Shared.Uncached;
    parentID: string;
}

export interface MinimalPossiblyUncachedEventThread extends Types.Shared.Uncached {
    guild?: Guild;
    guildID: string;
}

export interface PurgeOptions<T extends AnyTextableGuildChannel | Types.Shared.Uncached> {
    /** The ID of the message to purge after. */
    after?: string;
    /** The ID of the message to purge around. */
    around?: string;
    /** The ID of the message to purge before. */
    before?: string;
    /** The limit of messages to purge. `0` will return immediately, use `Infinity` for no limit. */
    limit: number;
    /** The reason for purging the messages. */
    reason?: string;
    /**
     * A function that returns true when a message is to be deleted. If `"break"` is returned, further iteration of messages will stop and purging will begin immediately.
     * @param message The message to filter.
     */
    filter?(message: Message<T>): boolean | "break" | PromiseLike<boolean | "break">;
}

export type ThreadParentChannel = TextChannel | AnnouncementChannel | ForumChannel | MediaChannel;

export interface RawRoleSubscriptionData {
    is_renewal: boolean;
    role_subscription_listing_id: string;
    tier_name: string;
    total_months_subscribed: number;
}

export interface RoleSubscriptionData {
    isRenewal: boolean;
    roleSubscriptionListingID: string;
    tierName: string;
    totalMonthsSubscribed: number;
}

export interface MessagePollOptions {
    /** If multiple votes can be selected. */
    allowMultiselect: boolean;
    /** The answers for this poll. Up to 10 can be specified. */
    answers: Array<PollAnswerOption>;
    /** The duration of this poll in hours. Up to 7 days (168 hours) */
    duration: number;
    layoutType?: PollLayoutType;
    /** The question for the poll. */
    question: PollQuestion;
}

export interface GetChannelPermissionsOptions {
    /** Whether to apply implicit permission masking for a missing `VIEW_CHANNEL`, or `CONNECT` in voice and stage channels. Not applied when the member is a bot. Defaults to true. */
    implicit?: boolean;
}

export interface RawPermissionsResponse {
    permissions: string;
}

export interface GetPollAnswerUsersOptions {
    /** Get members after this member id. */
    after?: string;
    /** The maximum number of users returned, defaults to 100. */
    limit?: number;
}

export interface RawPoll {
    allow_multiselect: boolean;
    answers: Array<RawPollAnswer>;
    expiry: string;
    layout_type: PollLayoutType;
    question: PollQuestion;
    results?: RawPollResults;
}

export interface RawPollAnswer {
    answer_id: number;
    poll_media: PollMedia;
}

export interface RawPollResults {
    answer_counts: Array<RawPollAnswerCount>;
    is_finalized: boolean;
}

export interface PollMedia {
    /** The emoji to dispaly. */
    emoji?: Types.Guilds.NullablePartialEmoji;
    // @FIXME: Discord has said this is currently always nonnull, but not to depend on that in the future (https://github.com/discord/discord-api-docs/pull/6746)
    /** The text. */
    text: string;
}

export interface PollQuestion extends Pick<PollMedia, "text"> {}

export interface PollAnswer {
    /** The id of this answer in relation to `results.answerCounts.id`. */
    answerID: number;
    /** The media object for this answer. */
    pollMedia: PollMedia;
}

export interface PollAnswerOption extends Pick<PollAnswer, "pollMedia"> {}

export interface RawPollAnswerCount {
    count: number;
    id: number;
    me_voted: boolean;
}

export interface PollResults {
    /** The counts for each answer. */
    answerCounts: Array<PollAnswerCount>;
    /** If the poll has been finalized. */
    isFinalized: boolean;
}

export interface PollAnswerCount {
    /** The count for this answer. */
    count: number;
    /** The id of this answer in relation to `answers.answerID`. */
    id: number;
    /** If the current user has voted for this answer. */
    meVoted: boolean;
    /** The IDs of the users that voted. This will always be out of sync unless you either {@link Poll#getAnswerUsers | fetch the answer voters over REST}, or if the poll was created after the bot started, and stays in the cache. */
    users: Array<string>;
}

export interface EventReaction {
    burst: boolean;
    burstColors?: Array<string>;
    emoji: Types.Guilds.PartialEmoji;
    type: ReactionType;
}

export interface RawMessageSnapshotMessage extends Pick<RawMessage, "type" | "content" | "embeds" | "attachments" | "timestamp" | "edited_timestamp" | "flags" | "mentions" | "mention_roles" | "sticker_items" | "components"> {}

export interface RawMessageSnapshot {
    message: RawMessageSnapshotMessage;
}
export interface MessageSnapshotMessage {
    attachments: Array<Attachment>;
    components: Array<MessageComponent>;
    content: string;
    editedTimestamp: Date | null;
    embeds: Array<Embed>;
    flags: number;
    mentions: Omit<MessageMentions, "everyone" | "members">;
    stickerItems: Array<StickerItem>;
    timestamp: Date;
    type: MessageTypes;
}

export interface MessageSnapshot {
    message: MessageSnapshotMessage;
}

export interface MessageMentions {
    /** The ids of the channels mentioned in this message. */
    channels: Array<string>;
    /** If @everyone/@here is mentioned in this message. */
    everyone: boolean;
    /** The members mentioned in this message. */
    members: Array<Member>;
    /** The ids of the roles mentioned in this message. */
    roles: Array<string>;
    /** The users mentioned in this message. */
    users: Array<User>;
}

export interface MessagePollResults {
    questionText: string;
    totalVotes: number;
    victorAnswerID?: number;
    victorAnswerText?: string;
    victorAnswerVotes: number;
}

export interface RawTextDisplayComponent extends TextDisplayComponent {}
export interface RawSeparatorComponent extends SeparatorComponent {}

export interface RawSectionComponent extends BaseComponent {
    accessory: RawThumbnailComponent | RawButtonComponent | RawOverflowMenuComponent;
    components: Array<RawTextDisplayComponent>;
    type: ComponentTypes.SECTION;
}

export type RawComponent = AnyRawMessageComponent | AnyRawModalComponent;
export type AnyRawMessageComponent = RawMessageComponent | RawMessageActionRowComponent | RawThumbnailComponent | RawMenuActionItemComponent;
export type AnyRawModalComponent = RawModalComponent | RawModalActionRowComponent | RawModalLabelComponent;
export type AnyRawBaseComponent = RawMessageComponent | RawModalComponent;
export type RawMessageActionRowComponent = RawButtonComponent | RawSelectMenuComponent | RawOverflowMenuComponent;
export type RawMessageComponent = RawMessageActionRow | RawSectionComponent | RawTextDisplayComponent | RawMediaGalleryComponent | RawSeparatorComponent | RawFileComponent | RawContainerComponent | RawCheckpointCardComponent | RawCollapsibleComponent;
/** @deprecated */
export type RawModalActionRowComponent = RawTextInput;
export type RawModalLabelComponent = RawCheckboxComponent | RawCheckboxGroupComponent | RawRadioGroupComponent | RawSelectMenuComponent | RawTextInput | RawModalFileUploadComponent | RawColorPickerComponent;
export type RawModalComponent = RawModalActionRow | RawModalLabel | RawTextDisplayComponent;
export type RawButtonComponent = RawTextButton | URLButton | RawPremiumButton;
export type RawSelectMenuComponent = RawStringSelectMenu | RawUserSelectMenu | RawRoleSelectMenu | RawMentionableSelectMenu | RawChannelSelectMenu;

export type ToComponentFromRaw<T extends RawComponent>
    = T extends RawMessageActionRow ? MessageActionRow
        : T extends RawModalActionRow ? ModalActionRow
            : T extends RawTextButton ? TextButton
                : T extends URLButton ? URLButton
                    : T extends RawStringSelectMenu ? StringSelectMenu
                        : T extends RawUserSelectMenu ? UserSelectMenu
                            : T extends RawRoleSelectMenu ? RoleSelectMenu
                                : T extends RawMentionableSelectMenu ? MentionableSelectMenu
                                    : T extends RawChannelSelectMenu ? ChannelSelectMenu
                                        : T extends RawTextInput ? TextInput
                                            : T extends RawSectionComponent ? SectionComponent
                                                : T extends RawTextDisplayComponent ? TextDisplayComponent
                                                    : T extends RawThumbnailComponent ? ThumbnailComponent
                                                        : T extends RawMediaGalleryComponent ? MediaGalleryComponent
                                                            : T extends RawSeparatorComponent ? SeparatorComponent
                                                                : T extends RawFileComponent ? FileComponent
                                                                    : T extends RawContainerComponent ? ContainerComponent
                                                                        : T extends RawModalLabel ? ModalLabel
                                                                            : T extends RawModalFileUploadComponent ? ModalFileUploadComponent
                                                                                : T extends RawRadioGroupComponent ? RadioGroupComponent
                                                                                    : T extends RawCheckboxComponent ? CheckboxComponent
                                                                                        : T extends RawCheckboxGroupComponent ? CheckboxGroupComponent
                                                                                            : T extends RawCheckpointCardComponent ? CheckpointCardComponent
                                                                                                : T extends RawCollapsibleComponent ? CollapsibleComponent
                                                                                                    : T extends RawOverflowMenuComponent ? OverflowMenuComponent
                                                                                                        : T extends RawTextMenuActionItem ? TextMenuActionItem
                                                                                                            : T extends URLMenuActionItem ? URLMenuActionItem
                                                                                                                : T extends RawColorPickerComponent ? ColorPickerComponent
                                                                                                                    : never;
export type ToRawFromComponent<T extends Component>
    = T extends MessageActionRow ? RawMessageActionRow
        : T extends ModalActionRow ? RawModalActionRow
            : T extends TextButton ? RawTextButton
                : T extends URLButton ? URLButton
                    : T extends StringSelectMenu ? RawStringSelectMenu
                        : T extends UserSelectMenu ? RawUserSelectMenu
                            : T extends RoleSelectMenu ? RawRoleSelectMenu
                                : T extends MentionableSelectMenu ? RawMentionableSelectMenu
                                    : T extends ChannelSelectMenu ? RawChannelSelectMenu
                                        : T extends TextInput ? RawTextInput
                                            : T extends SectionComponent ? RawSectionComponent
                                                : T extends TextDisplayComponent ? RawTextDisplayComponent
                                                    : T extends ThumbnailComponent ? RawThumbnailComponent
                                                        : T extends MediaGalleryComponent ? RawMediaGalleryComponent
                                                            : T extends SeparatorComponent ? RawSeparatorComponent
                                                                : T extends FileComponent ? RawFileComponent
                                                                    : T extends ContainerComponent ? RawContainerComponent
                                                                        : T extends ModalLabel ? RawModalLabel
                                                                            : T extends ModalFileUploadComponent ? RawModalFileUploadComponent
                                                                                : T extends RadioGroupComponent ? RawRadioGroupComponent
                                                                                    : T extends CheckboxComponent ? RawCheckboxComponent
                                                                                        : T extends CheckboxGroupComponent ? RawCheckboxGroupComponent
                                                                                            : T extends CheckpointCardComponent ? RawCheckpointCardComponent
                                                                                                : T extends CollapsibleComponent ? RawCollapsibleComponent
                                                                                                    : T extends OverflowMenuComponent ? RawOverflowMenuComponent
                                                                                                        : T extends TextMenuActionItem ? RawTextMenuActionItem
                                                                                                            : T extends URLMenuActionItem ? URLMenuActionItem
                                                                                                                : T extends ColorPickerComponent ? RawColorPickerComponent
                                                                                                                    : never;

export interface RawActionRowBase<T extends RawComponent> extends BaseComponent {
    components: Array<T>;
    type: ComponentTypes.ACTION_ROW;
}

export interface RawMessageActionRow extends RawActionRowBase<RawMessageActionRowComponent> {}
/** @deprecated */
export interface RawModalActionRow extends RawActionRowBase<RawModalActionRowComponent> {}
export type ActionRowToRaw<T extends MessageActionRow | ModalActionRow>
    = T extends MessageActionRow ? RawMessageActionRow
        : T extends ModalActionRow ? RawModalActionRow : never;

export type Component = AnyMessageComponent | AnyModalComponent;
export type AnyMessageComponent = MessageComponent | MessageActionRowComponent | ThumbnailComponent | MenuActionItemComponent;
export type AnyModalComponent = ModalComponent | ModalActionRowComponent | ModalLabelComponent;
export type AnyBaseComponent = MessageComponent | ModalComponent;
export type MessageActionRowComponent = ButtonComponent | SelectMenuComponent | OverflowMenuComponent;
export type MessageComponent = MessageActionRow | SectionComponent | TextDisplayComponent | MediaGalleryComponent | SeparatorComponent | FileComponent | ContainerComponent | CheckpointCardComponent | CollapsibleComponent;
/** @deprecated */
export type ModalActionRowComponent = TextInput;
/** a child of a label component */
export type ModalLabelComponent = CheckboxComponent | CheckboxGroupComponent | RadioGroupComponent | SelectMenuComponent | TextInput | ModalFileUploadComponent | ColorPickerComponent;
export type ModalComponent = ModalActionRow | ModalLabel | TextDisplayComponent;
export type ButtonComponent = TextButton | URLButton | PremiumButton;
export type SelectMenuComponent = StringSelectMenu | UserSelectMenu | RoleSelectMenu | MentionableSelectMenu | ChannelSelectMenu;

export interface RadioGroupComponent extends BaseComponent {
    customID: string;
    id?: number;
    options: Array<RadioGroupOption>;
    required?: boolean;
    type: ComponentTypes.RADIO_GROUP;
}

export interface RawRadioGroupComponent extends BaseComponent {
    custom_id: string;
    id?: number;
    options: Array<RawRadioGroupOption>;
    required?: boolean;
    type: ComponentTypes.RADIO_GROUP;
}

export interface RadioGroupOption {
    default?: boolean;
    description?: string;
    label: string;
    value: string;
}

export interface RawRadioGroupOption {
    default?: boolean;
    description?: string;
    label: string;
    value: string;
}

export interface CheckboxComponent extends BaseComponent {
    customID: string;
    default?: boolean;
    id?: number;
    type: ComponentTypes.CHECKBOX;
}

export interface RawCheckboxComponent extends BaseComponent {
    custom_id: string;
    default?: boolean;
    id?: number;
    type: ComponentTypes.CHECKBOX;
}

export interface CheckboxGroupComponent extends BaseComponent {
    customID: string;
    id?: number;
    maxValues?: number;
    minValues?: number;
    options: Array<CheckboxGroupOption>;
    required?: boolean;
    type: ComponentTypes.CHECKBOX_GROUP;
}

export interface RawCheckboxGroupComponent extends BaseComponent {
    custom_id: string;
    id?: number;
    max_values?: number;
    min_values?: number;
    options: Array<RawCheckboxGroupOption>;
    required?: boolean;
    type: ComponentTypes.CHECKBOX_GROUP;
}

export interface CheckboxGroupOption {
    default?: boolean;
    description?: string;
    label: string;
    value: string;
}

export interface RawCheckboxGroupOption {
    default?: boolean;
    description?: string;
    label: string;
    value: string;
}

export interface BaseComponent {
    /** Autoincremented number if not provided */
    id?: number;
    type: ComponentTypes;
}

export interface ActionRowBase<T extends Component> extends BaseComponent {
    components: Array<T>;
    type: ComponentTypes.ACTION_ROW;
}

export interface MessageActionRow extends ActionRowBase<MessageActionRowComponent> {}
/** @deprecated */
export interface ModalActionRow extends ActionRowBase<ModalActionRowComponent> {}

export interface ButtonBase extends BaseComponent {
    disabled?: boolean;
    emoji?: Types.Guilds.NullablePartialEmoji;
    label?: string;
    style: ButtonStyles;
    type: ComponentTypes.BUTTON;
}

export interface RawTextButton extends ButtonBase {
    custom_id: string;
    style: ButtonStyles.PRIMARY | ButtonStyles.SECONDARY | ButtonStyles.SUCCESS | ButtonStyles.DANGER;
}

export interface TextButton extends ButtonBase {
    customID: string;
    style: ButtonStyles.PRIMARY | ButtonStyles.SECONDARY | ButtonStyles.SUCCESS | ButtonStyles.DANGER;
}

export interface URLButton extends ButtonBase {
    style: ButtonStyles.LINK;
    url: string;
}

export interface RawPremiumButton extends Omit<ButtonBase, "label" | "emoji"> {
    sku_id: string;
    style: ButtonStyles.PREMIUM;
}

export interface PremiumButton extends Omit<ButtonBase, "label" | "emoji"> {
    skuID: string;
    style: ButtonStyles.PREMIUM;
}

export interface RawSelectMenuBase<T extends SelectMenuTypes> extends BaseComponent {
    custom_id: string;
    disabled?: boolean;
    max_values?: number;
    min_values?: number;
    placeholder?: string;
    required?: boolean;
    type: T;
}

export interface RawStringSelectMenuOptions {
    options: Array<SelectOption>;
}

export interface RawChannelSelectMenuOptions {
    channel_types: Array<ChannelTypes>;
}

export interface RawStringSelectMenu extends RawSelectMenuBase<ComponentTypes.STRING_SELECT>, RawStringSelectMenuOptions {}
export interface RawUserSelectMenu extends RawSelectMenuBase<ComponentTypes.USER_SELECT>, DefaultValuesRaw {}
export interface RawRoleSelectMenu extends RawSelectMenuBase<ComponentTypes.ROLE_SELECT>, DefaultValuesRaw {}
export interface RawMentionableSelectMenu extends RawSelectMenuBase<ComponentTypes.MENTIONABLE_SELECT>, DefaultValuesRaw {}
export interface RawChannelSelectMenu extends RawSelectMenuBase<ComponentTypes.CHANNEL_SELECT>, RawChannelSelectMenuOptions, DefaultValuesRaw {}

export interface SelectMenuBase<T extends SelectMenuTypes> extends BaseComponent {
    customID: string;
    disabled?: boolean;
    maxValues?: number;
    minValues?: number;
    placeholder?: string;
    required?: boolean;
    type: T;
}

interface DefaultValuesRaw {
    default_values?: Array<Types.Interactions.SelectMenuDefaultValue>;
}

interface DefaultValues {
    defaultValues?: Array<Types.Interactions.SelectMenuDefaultValue>;
}

export interface StringSelectMenuOptions {
    options: Array<SelectOption>;
}

export interface ChannelSelectMenuOptions {
    channelTypes: Array<ChannelTypes>;
}

export interface StringSelectMenu extends SelectMenuBase<ComponentTypes.STRING_SELECT>, StringSelectMenuOptions {}
export interface UserSelectMenu extends SelectMenuBase<ComponentTypes.USER_SELECT>, DefaultValues {}
export interface RoleSelectMenu extends SelectMenuBase<ComponentTypes.ROLE_SELECT>, DefaultValues {}
export interface MentionableSelectMenu extends SelectMenuBase<ComponentTypes.MENTIONABLE_SELECT>, DefaultValues {}
export interface ChannelSelectMenu extends SelectMenuBase<ComponentTypes.CHANNEL_SELECT>, ChannelSelectMenuOptions, DefaultValues {}

export interface SelectOption {
    default?: boolean;
    description?: string;
    emoji?: Types.Guilds.NullablePartialEmoji;
    label: string;
    value: string;
}

export interface RawTextInput extends BaseComponent {
    custom_id: string;
    /** @deprecated */
    label?: string;
    max_length?: number;
    min_length?: number;
    placeholder?: string;
    required?: boolean;
    style: TextInputStyles;
    type: ComponentTypes.TEXT_INPUT;
    value?: string;
}

export interface TextInput extends BaseComponent {
    customID: string;
    /** @deprecated */
    label?: string;
    maxLength?: number;
    minLength?: number;
    placeholder?: string;
    required?: boolean;
    style: TextInputStyles;
    type: ComponentTypes.TEXT_INPUT;
    value?: string;
}

export interface RawUnfurledMediaItem {
    attachment_id?: string;
    content_scan_metadata?: RawContentScanMetadata;
    content_type?: string;
    flags?: number;
    height?: number | null;
    placeholder?: string;
    placeholder_version?: number;
    proxy_url?: string;
    url: string;
    width?: number | null;
}

export interface RawContentScanMetadata {
    flags: number;
}

export interface UnfurledMediaItem {
    attachmentID?: string;
    /** The results of Discord's content scanning, if the media has been scanned. This may be added later in a message update. */
    contentScanMetadata?: ContentScanMetadata;
    contentType?: string;
    /** The {@link Constants~UnfurledMediaItemFlags | Unfurled Media Item Flags} for this media. */
    flags?: number;
    height?: number | null;
    /** A [thumbhash](https://evanw.github.io/thumbhash/) placeholder, if this is an image or video. */
    placeholder?: string;
    placeholderVersion?: number;
    proxyURL?: string;
    url: string;
    width?: number | null;
}

export interface ContentScanMetadata {
    /** The {@link Constants~ContentScanMetadataFlags | Content Scan Metadata Flags} for this media. */
    flags: number;
}

export interface SectionComponent extends BaseComponent {
    accessory: ThumbnailComponent | ButtonComponent | OverflowMenuComponent;
    components: Array<TextDisplayComponent>;
    type: ComponentTypes.SECTION;
}

export interface TextDisplayComponent extends BaseComponent {
    content: string;
    type: ComponentTypes.TEXT_DISPLAY;
}

export interface ThumbnailComponent extends BaseComponent {
    description?: string | null;
    media: UnfurledMediaItem;
    /** Defaults to {@link Constants~ThumbnailSizes.LARGE_RESPONSIVE | LARGE_RESPONSIVE}. */
    size?: ThumbnailSizes;
    spoiler?: boolean;
    type: ComponentTypes.THUMBNAIL;
}

export interface RawThumbnailComponent extends BaseComponent {
    description?: string | null;
    media: RawUnfurledMediaItem;
    size?: ThumbnailSizes;
    spoiler?: boolean;
    type: ComponentTypes.THUMBNAIL;
}

export interface RawMediaGalleryItem {
    description?: string | null;
    media: RawUnfurledMediaItem;
    spoiler?: boolean;
}

export interface MediaGalleryItem {
    description?: string | null;
    media: UnfurledMediaItem;
    spoiler?: boolean;
}

export interface MediaGalleryComponent extends BaseComponent {
    items: Array<MediaGalleryItem>;
    type: ComponentTypes.MEDIA_GALLERY;
}

export interface RawMediaGalleryComponent extends BaseComponent {
    items: Array<RawMediaGalleryItem>;
    type: ComponentTypes.MEDIA_GALLERY;
}

export interface SeparatorComponent extends BaseComponent {
    divider?: boolean;
    spacing?: SeparatorSpacingSize;
    type: ComponentTypes.SEPARATOR;
}

export interface FileComponent extends BaseComponent {
    // The UnfurledMediaItem ONLY supports attachment://<filename> references
    file: UnfurledMediaItem;
    /** Only present in responses. */
    name?: string;
    /** Only present in responses. */
    size?: number;
    spoiler?: boolean;
    type: ComponentTypes.FILE;
}

export interface RawFileComponent extends BaseComponent {
    // The RawUnfurledMediaItem ONLY supports attachment://<filename> references
    file: RawUnfurledMediaItem;
    /** Only present in responses. */
    name?: string;
    /** Only present in responses. */
    size?: number;
    spoiler?: boolean;
    type: ComponentTypes.FILE;
}

export interface ContainerComponent extends BaseComponent {
    accentColor?: number;
    components: Array<MessageActionRow | TextDisplayComponent | SectionComponent | MediaGalleryComponent | SeparatorComponent | FileComponent | CollapsibleComponent>;
    spoiler?: boolean;
    type: ComponentTypes.CONTAINER;
}

export interface RawContainerComponent extends BaseComponent {
    accent_color?: number;
    components: Array<RawMessageActionRow | RawTextDisplayComponent | RawSectionComponent | RawMediaGalleryComponent | RawSeparatorComponent | RawFileComponent | RawCollapsibleComponent>;
    spoiler?: boolean;
    type: ComponentTypes.CONTAINER;
}

export interface ModalLabel extends BaseComponent {
    component: ModalLabelComponent;
    description?: string;
    label: string;
    type: ComponentTypes.LABEL;
}

export interface RawModalLabel extends BaseComponent {
    component: RawModalLabelComponent;
    description?: string;
    label: string;
    type: ComponentTypes.LABEL;
}

export interface ModalFileUploadComponent extends BaseComponent {
    customID: string;
    fileTypes?: Array<FilterFileTypes>;
    maxValues?: number;
    minValues?: number;
    required?: boolean;
    type: ComponentTypes.FILE_UPLOAD;
}

export interface RawModalFileUploadComponent extends BaseComponent {
    custom_id: string;
    file_types?: Array<FilterFileTypes>;
    max_values?: number;
    min_values?: number;
    required?: boolean;
    type: ComponentTypes.FILE_UPLOAD;
}

export type CollapsibleItemComponent = MessageActionRow | SectionComponent | TextDisplayComponent | MediaGalleryComponent | FileComponent | SeparatorComponent;
export type RawCollapsibleItemComponent = RawMessageActionRow | RawSectionComponent | RawTextDisplayComponent | RawMediaGalleryComponent | RawFileComponent | RawSeparatorComponent;

/** Expanding and collapsing items happens client side, no interaction is sent. */
export interface CollapsibleComponent extends BaseComponent {
    items: Array<CollapsibleItem>;
    type: ComponentTypes.COLLAPSIBLE;
}

export interface RawCollapsibleComponent extends BaseComponent {
    items: Array<RawCollapsibleItem>;
    type: ComponentTypes.COLLAPSIBLE;
}

export interface CollapsibleItem {
    components: Array<CollapsibleItemComponent>;
    description?: string;
    /** If this item is expanded when the message is first displayed. */
    expanded?: boolean;
    label: string;
}

export interface RawCollapsibleItem {
    components: Array<RawCollapsibleItemComponent>;
    description?: string;
    expanded?: boolean;
    label: string;
}

export interface OverflowMenuComponent extends BaseComponent {
    /** At most 8 menu action items can be present across all groups. */
    groups: Array<OverflowMenuGroup>;
    type: ComponentTypes.OVERFLOW_MENU;
}

export interface RawOverflowMenuComponent extends BaseComponent {
    groups: Array<RawOverflowMenuGroup>;
    type: ComponentTypes.OVERFLOW_MENU;
}

export interface OverflowMenuGroup {
    components: Array<MenuActionItemComponent>;
    label?: string;
}

export interface RawOverflowMenuGroup {
    components: Array<RawMenuActionItemComponent>;
    label?: string;
}

export type MenuActionItemComponent = TextMenuActionItem | URLMenuActionItem;
export type RawMenuActionItemComponent = RawTextMenuActionItem | URLMenuActionItem;

export interface MenuActionItemBase extends BaseComponent {
    description?: string;
    disabled?: boolean;
    emoji?: Types.Guilds.NullablePartialEmoji;
    label: string;
    /** Defaults to {@link Constants~MenuActionItemStyles.DEFAULT | DEFAULT}. */
    style?: MenuActionItemStyles;
    type: ComponentTypes.MENU_ACTION_ITEM;
}

export interface RawTextMenuActionItem extends MenuActionItemBase {
    custom_id: string;
    style?: MenuActionItemStyles.DEFAULT | MenuActionItemStyles.DANGER;
}

export interface TextMenuActionItem extends MenuActionItemBase {
    customID: string;
    style?: MenuActionItemStyles.DEFAULT | MenuActionItemStyles.DANGER;
}

export interface URLMenuActionItem extends MenuActionItemBase {
    style: MenuActionItemStyles.LINK;
    url: string;
}

export interface ColorPickerComponent extends BaseComponent {
    customID: string;
    /** The color selected when the modal opens, as an RGB integer. */
    default?: number;
    /** Defaults to `true`. */
    required?: boolean;
    type: ComponentTypes.COLOR_PICKER;
}

export interface RawColorPickerComponent extends BaseComponent {
    custom_id: string;
    default?: number;
    required?: boolean;
    type: ComponentTypes.COLOR_PICKER;
}

/** Only received in messages, applications cannot send this. */
export interface CheckpointCardComponent extends BaseComponent {
    checkpointData: CheckpointData;
    type: ComponentTypes.CHECKPOINT_CARD;
}

export interface RawCheckpointCardComponent extends BaseComponent {
    checkpoint_data: RawCheckpointData;
    type: ComponentTypes.CHECKPOINT_CARD;
}

export type CheckpointData = Checkpoint2025Data | Checkpoint2026Data;
export type RawCheckpointData = RawCheckpoint2025Data | RawCheckpoint2026Data;

export interface CheckpointGuild {
    guildIcon: string | null;
    guildID: string;
    guildName: string;
}

export interface RawCheckpointGuild {
    guild_icon: string | null;
    guild_id: string;
    guild_name: string;
}

export interface CheckpointEmoji {
    /** Not present for unicode emojis. */
    emojiID?: string | null;
    emojiName?: string | null;
}

export interface RawCheckpointEmoji {
    /** Not present for unicode emojis. */
    emoji_id?: string | null;
    emoji_name?: string | null;
}

export interface CheckpointGame {
    applicationID: string;
    applicationImageID: string | null;
    applicationName: string;
}

export interface RawCheckpointGame {
    application_id: string;
    application_image_id: string | null;
    application_name: string;
}

export interface Checkpoint2025Data {
    cardID: string;
    numEmojisSent: number;
    numMessagesSent: number;
    powerLevel: number;
    powerLevelPercentile: number;
    topEmoji?: CheckpointEmoji;
    topGame?: CheckpointGame;
    topGuild?: CheckpointGuild;
    totalVoiceMinutes: number;
    version: CheckpointVersions.V2025;
}

export interface RawCheckpoint2025Data {
    card_id: string;
    num_emojis_sent: number;
    num_messages_sent: number;
    power_level: number;
    power_level_percentile: number;
    top_emoji?: RawCheckpointEmoji | null;
    top_game?: RawCheckpointGame | null;
    top_guild?: RawCheckpointGuild | null;
    total_voice_minutes: number;
    version: CheckpointVersions.V2025;
}

export interface CheckpointCharacter {
    aura: CheckpointCharacterAuras;
    base: CheckpointCharacterBases;
    face: CheckpointCharacterFaces;
    hat: CheckpointCharacterHats;
    outfit: CheckpointCharacterOutfits;
    shoes: CheckpointCharacterShoes;
    wearable: CheckpointCharacterWearables;
}

export interface Checkpoint2026Stats {
    numEmojisSent: number;
    numMessagesSent: number;
    powerLevel: number;
    powerLevelPercentile: number;
    topEmoji?: CheckpointEmoji;
    topGame?: CheckpointGame;
    topGuild?: CheckpointGuild;
    topGuildNumDaysInteracted: number;
    totalDaysPlayed: number;
    totalVoiceMinutes: number;
}

export interface RawCheckpoint2026Stats {
    num_emojis_sent: number;
    num_messages_sent: number;
    power_level: number;
    power_level_percentile: number;
    top_emoji?: RawCheckpointEmoji | null;
    top_game?: RawCheckpointGame | null;
    top_guild?: RawCheckpointGuild | null;
    top_guild_num_days_interacted: number;
    total_days_played: number;
    total_voice_minutes: number;
}

export interface Checkpoint2026Data {
    cardColorPalette: CheckpointCardColorPalettes;
    character?: CheckpointCharacter;
    stats?: Checkpoint2026Stats;
    version: CheckpointVersions.V2026;
}

export interface RawCheckpoint2026Data {
    card_color_palette?: CheckpointCardColorPalettes;
    character?: CheckpointCharacter | null;
    stats?: RawCheckpoint2026Stats | null;
    version: CheckpointVersions.V2026;
}

export interface IconEmoji {
    id: string | null;
    name: string | null;
}

export type ParentChannelType<CH extends GuildChannel>
    = CH["type"] extends ThreadChannels ? TextChannel | AnnouncementChannel | ForumChannel | MediaChannel
        : CH["type"] extends Exclude<GuildChannels, ThreadChannels> ? CategoryChannel
            : TextChannel | AnnouncementChannel | ForumChannel | MediaChannel | CategoryChannel;

/* eslint-disable @typescript-eslint/member-ordering */
export interface MessageComponentTypeMap {
    [ComponentTypes.ACTION_ROW]: MessageActionRow;
    [ComponentTypes.BUTTON]: ButtonComponent;
    [ComponentTypes.STRING_SELECT]: StringSelectMenu;
    [ComponentTypes.TEXT_INPUT]: TextInput;
    [ComponentTypes.USER_SELECT]: UserSelectMenu;
    [ComponentTypes.ROLE_SELECT]: RoleSelectMenu;
    [ComponentTypes.MENTIONABLE_SELECT]: MentionableSelectMenu;
    [ComponentTypes.CHANNEL_SELECT]: ChannelSelectMenu;
    [ComponentTypes.SECTION]: SectionComponent;
    [ComponentTypes.TEXT_DISPLAY]: TextDisplayComponent;
    [ComponentTypes.THUMBNAIL]: ThumbnailComponent;
    [ComponentTypes.MEDIA_GALLERY]: MediaGalleryComponent;
    [ComponentTypes.FILE]: FileComponent;
    [ComponentTypes.SEPARATOR]: SeparatorComponent;
    [ComponentTypes.CONTENT_INVENTORY_ENTRY]: never;
    [ComponentTypes.CONTAINER]: ContainerComponent;
    [ComponentTypes.LABEL]: ModalLabel;
    [ComponentTypes.FILE_UPLOAD]: ModalFileUploadComponent;
    [ComponentTypes.CHECKPOINT_CARD]: CheckpointCardComponent;
    [ComponentTypes.RADIO_GROUP]: RadioGroupComponent;
    [ComponentTypes.CHECKBOX_GROUP]: CheckboxGroupComponent;
    [ComponentTypes.CHECKBOX]: CheckboxComponent;
    [ComponentTypes.COLLAPSIBLE]: CollapsibleComponent;
    [ComponentTypes.OVERFLOW_MENU]: OverflowMenuComponent;
    [ComponentTypes.MENU_ACTION_ITEM]: MenuActionItemComponent;
    [ComponentTypes.COLOR_PICKER]: ColorPickerComponent;
}
export interface RawMessageComponentTypeMap {
    [ComponentTypes.ACTION_ROW]: RawMessageActionRow;
    [ComponentTypes.BUTTON]: RawButtonComponent;
    [ComponentTypes.STRING_SELECT]: RawStringSelectMenu;
    [ComponentTypes.TEXT_INPUT]: RawTextInput;
    [ComponentTypes.USER_SELECT]: RawUserSelectMenu;
    [ComponentTypes.ROLE_SELECT]: RawRoleSelectMenu;
    [ComponentTypes.MENTIONABLE_SELECT]: RawMentionableSelectMenu;
    [ComponentTypes.CHANNEL_SELECT]: RawChannelSelectMenu;
    [ComponentTypes.SECTION]: RawSectionComponent;
    [ComponentTypes.TEXT_DISPLAY]: RawTextDisplayComponent;
    [ComponentTypes.THUMBNAIL]: RawThumbnailComponent;
    [ComponentTypes.MEDIA_GALLERY]: RawMediaGalleryComponent;
    [ComponentTypes.FILE]: RawFileComponent;
    [ComponentTypes.SEPARATOR]: RawSeparatorComponent;
    [ComponentTypes.CONTENT_INVENTORY_ENTRY]: never;
    [ComponentTypes.CONTAINER]: RawContainerComponent;
    [ComponentTypes.LABEL]: RawModalLabel;
    [ComponentTypes.FILE_UPLOAD]: RawModalFileUploadComponent;
    [ComponentTypes.CHECKPOINT_CARD]: RawCheckpointCardComponent;
    [ComponentTypes.RADIO_GROUP]: RawRadioGroupComponent;
    [ComponentTypes.CHECKBOX_GROUP]: RawCheckboxGroupComponent;
    [ComponentTypes.CHECKBOX]: RawCheckboxComponent;
    [ComponentTypes.COLLAPSIBLE]: RawCollapsibleComponent;
    [ComponentTypes.OVERFLOW_MENU]: RawOverflowMenuComponent;
    [ComponentTypes.MENU_ACTION_ITEM]: RawMenuActionItemComponent;
    [ComponentTypes.COLOR_PICKER]: RawColorPickerComponent;
}

/* eslint-enable @typescript-eslint/member-ordering */
