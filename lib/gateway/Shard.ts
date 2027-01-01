/** @module Shard */
import { randomBytes } from "node:crypto";
import { inspect } from "node:util";

import WebSocket, { type Data } from "ws";

import { GatewayCloseCodes, GatewayOPCodes, GATEWAY_VERSION, Intents } from "../Constants";
import Bucket from "../rest/Bucket";
import Base from "../structures/Base";
import ClientApplication from "../structures/ClientApplication";
import ExtendedUser from "../structures/ExtendedUser";
import { GatewayError, RateLimitedError } from "../util/Errors";
import TypedEmitter from "../util/TypedEmitter";

import CompressionConfigs from "./compression/config";

import type Compressor from "./compression/base";
import type ShardManager from "./ShardManager";
import type Client from "../Client";
import type Guild from "../structures/Guild";
import type Member from "../structures/Member";
import type Soundboard from "../structures/Soundboard";
import type * as Types from "../types/namespaced";

/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-require-imports */
// @ts-ignore
let Erlpack: typeof import("erlpack") | undefined;
try {
    Erlpack = require("erlpack");
// eslint-disable-next-line no-empty
} catch {}
/* eslint-enable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-require-imports */

/** Represents a gateway connection to Discord. See {@link Types.Events.ShardEvents | Shard Events} for a list of events. */
export default class Shard extends TypedEmitter<Types.Events.ShardEvents> {
    private _compressor: Compressor | undefined;
    private _connectTimeout: NodeJS.Timeout | null;
    // nonce -> the guild and options it was requested with
    private _getAllUsersRequests: Map<string, { guildID: string; options: Types.Gateway.RequestGuildMembersOptions | undefined }>;
    private _guildCreateTimeout: NodeJS.Timeout | null;
    private _guildsReceived: boolean;
    private _heartbeatInterval: NodeJS.Timeout | null;
    private _requestChannelInfoPromise: Record<string, { channels: Array<Types.Gateway.ChannelInfoWithChannel>; guildID: string; timeout: NodeJS.Timeout; reject(reason?: unknown): void; resolve(value: unknown): void }>;
    private _requestMembersPromise: Record<string, { members: Array<Member>; received: number; timeout: NodeJS.Timeout; reject(reason?: unknown): void; resolve(value: Array<Member>): void }>;
    private _requestSoundboardSoundsPromise: Record<string, { guildID: string; soundboardSounds: Array<Soundboard>; timeout: NodeJS.Timeout; reject(reason?: unknown): void; resolve(value: unknown): void }>;
    client!: Client;
    connectAttempts: number;
    connecting: boolean;
    globalBucket!: Bucket;
    id: number;
    lastHeartbeatAck: boolean;
    lastHeartbeatReceived: number;
    lastHeartbeatSent: number;
    latency: number;
    manager!: ShardManager;
    preReady: boolean;
    presence!: Required<Types.Gateway.UpdatePresenceOptions>;
    presenceUpdateBucket!: Bucket;
    ready: boolean;
    reconnectInterval: number;
    resumeURL: string | null;
    sequence: number;
    sessionID: string | null;
    status: Types.Gateway.ShardStatus;
    ws!: WebSocket | null;
    constructor(id: number, manager: ShardManager) {
        super();
        Object.defineProperties(this, {
            client: {
                value: manager.client,
                enumerable: false,
                writable: false,
                configurable: false,
            },
            manager: {
                value: manager,
                enumerable: false,
                writable: true,
                configurable: false,
            },
            ws: {
                value: null,
                enumerable: false,
                writable: true,
                configurable: false,
            },
        });

        this.onPacket = this.onPacket.bind(this);
        this.onWSClose = this.onWSClose.bind(this);
        this.onWSError = this.onWSError.bind(this);
        this.onWSMessage = this.onWSMessage.bind(this);
        this.onWSOpen = this.onWSOpen.bind(this);
        this.connectAttempts = 0;
        this._connectTimeout = null;
        this.connecting = false;
        this._getAllUsersRequests = new Map();
        this._guildCreateTimeout = null;
        this._guildsReceived = false;
        this._heartbeatInterval = null;
        this.id = id;
        this.lastHeartbeatAck = true;
        this.lastHeartbeatReceived = 0;
        this.lastHeartbeatSent = 0;
        this.latency = Infinity;
        this.preReady = false;
        this.ready = false;
        this.reconnectInterval = 1000;
        this._requestChannelInfoPromise = {};
        this._requestMembersPromise = {};
        this._requestSoundboardSoundsPromise = {};
        this.resumeURL = null;
        this.sequence = 0;
        this.sessionID = null;
        this.status = "disconnected";
        this.hardReset();
    }

    private get _token(): string {
        return this.client.options.auth!;
    }

    private _getAllUsersDone(nonce: string): void {
        if (this._getAllUsersRequests.delete(nonce) && this._guildsReceived) {
            void this.checkReady();
        }
    }

    private _ready(data: Types.GatewayRaw.ReadyPacket["d"]): void {
        this.connectAttempts = 0;
        this.reconnectInterval = 1000;
        this.connecting = false;
        if (this._connectTimeout) {
            clearTimeout(this._connectTimeout);
        }
        this.status = "ready";
        this.client.shards["_ready"](this.id);
        this.client["_application"] = new ClientApplication(data.application, this.client);
        if (this.client["_user"]) {
            this.client.users.update(data.user);
        } else {
            this.client["_user"] = this.client.users.add(new ExtendedUser(data.user as Types.Users.RawOAuthUser, this.client));
        }

        let url = data.resume_gateway_url;
        if (url.includes("?")) {
            url = url.slice(0, url.indexOf("?"));
        }
        if (!url.endsWith("/")) {
            url += "/";
        }
        this.resumeURL = `${url}?v=${GATEWAY_VERSION}&encoding=${Erlpack ? "etf" : "json"}`;
        if (this.client.shards.options.compress) {
            const type = this.client.shards.options.compress === "zstd-stream" ? "zstd-stream" : "zlib-stream";
            this.resumeURL += `&compress=${type}`;
        }
        this.sessionID = data.session_id;

        for (const guild of data.guilds) {
            this.client.guilds.delete(guild.id);
            this.client.unavailableGuilds.update(guild);
        }

        this.preReady = true;
        this.emit("preReady");

        if (this.client.unavailableGuilds.size !== 0 && data.guilds.length !== 0) {
            void this.restartGuildCreateTimeout();
        } else {
            void this.checkReady();
        }
    }

    // getAllUsers requests are low priority, so the hundreds sent after identifying don't hold up everything else
    private async _requestGuildMembers(guildID: string, options: Types.Gateway.RequestGuildMembersOptions | undefined, getAllUsers: boolean): Promise<Array<Member>> {
        const opts = {
            guild_id: guildID,
            limit: options?.limit ?? 0,
            user_ids: options?.userIDs,
            query: options?.query,
            nonce: randomBytes(16).toString("hex"),
            presences: options?.presences ?? false,
        };
        if (!opts.user_ids && !opts.query) {
            opts.query = "";
        }
        if (!opts.query && !opts.user_ids) {
            if (!(this.client.shards.options.intents & Intents.GUILD_MEMBERS)) {
                throw new TypeError("Cannot request all members without the GUILD_MEMBERS intent.");
            }
            const guild = this.client.guilds.get(guildID);
            if (guild) {
                guild["updateMemberLimit"](true);
            }
        }
        if (opts.presences && (!(this.client.shards.options.intents & Intents.GUILD_PRESENCES))) {
            throw new TypeError("Cannot request presences without the GUILD_PRESENCES intent.");
        }
        if (opts.user_ids && opts.user_ids.length > 100) {
            throw new TypeError("Cannot request more than 100 users at once.");
        }
        if (getAllUsers) {
            this._getAllUsersRequests.set(opts.nonce, { guildID, options });
        }
        this.send(GatewayOPCodes.REQUEST_GUILD_MEMBERS, opts, false, getAllUsers);
        return new Promise<Array<Member>>((resolve, reject) => this._requestMembersPromise[opts.nonce] = {
            members: [],
            received: 0,
            timeout: setTimeout(() => {
                resolve(this._requestMembersPromise[opts.nonce].members);
                delete this._requestMembersPromise[opts.nonce];
            }, options?.timeout ?? this.client.rest.options.requestTimeout),
            resolve,
            reject,
        });
    }

    private _requestMembersRateLimited(nonce: string, retryAfter: number): void {
        const delay = retryAfter * 1000;
        const pending = this._requestMembersPromise[nonce];
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        if (pending) {
            clearTimeout(pending.timeout);
            delete this._requestMembersPromise[nonce];
        }
        const request = this._getAllUsersRequests.get(nonce);
        if (request) {
            // nothing waits on getAllUsers requests, so they're sent again instead
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            pending?.resolve(pending.members);
            // it stays pending until it's sent again, so waitForAllUsers can't become ready early. A reset clears it, so nothing is sent on a new connection
            setTimeout(() => {
                if (this._getAllUsersRequests.delete(nonce)) {
                    void this._requestGuildMembers(request.guildID, request.options, true);
                }
            }, delay);
            return;
        }
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        pending?.reject(new RateLimitedError(`Requesting all members of a guild is ratelimited, retry after ${delay}ms`, delay));
    }

    private _resume(): void {
        this.connectAttempts = 0;
        this.reconnectInterval = 1000;
        this.connecting = false;
        if (this._connectTimeout) {
            clearTimeout(this._connectTimeout);
        }
        this.status = "ready";
        this.client.shards["_ready"](this.id);
        void this.checkReady();
        this.emit("resume");
    }

    // called once all guilds have been received
    private async checkReady(): Promise<void> {
        if (this.ready) {
            return;
        }
        this._guildsReceived = true;
        if (this.client.shards.options.waitForAllUsers && this._getAllUsersRequests.size !== 0) {
            return;
        }
        this.ready = true;
        this.emit("ready");
    }

    private createGuild(data: Types.Guilds.RawGuild): Guild {
        this.client.guildShardMap.set(data.id, this.id);
        const guild = this.client.guilds.update(data);
        if (this.client.shards.options.getAllUsers && guild.members.size < guild.memberCount) {
            void this._requestGuildMembers(guild.id, { presences: (this.client.shards.options.intents & Intents.GUILD_PRESENCES) === Intents.GUILD_PRESENCES }, true);
        }

        return guild;
    }

    private async initialize(): Promise<void> {
        if (!this._token) {
            this.disconnect(false, new TypeError("Invalid Token.")); return;
        }
        this.status = "connecting";
        if (this.client.shards.options.compress) {
            const type = this.client.shards.options.compress;
            const library = this.client.shards.options.compressLibrary;
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            const config = CompressionConfigs[type]?.find(cnf => cnf.name === library);
            if (!config) {
                throw new Error("Invalid compression config");
            }

            this.client.emit("debug", `Initializing ${type} compression with ${library}.`);
            this._compressor = new (config.getClass())(this);
        }
        if (!this.client.shards.options.override.gatewayURLIsResumeURL && this.sessionID) {
            if (this.resumeURL === null) {
                this.client.emit("warn", "Resume url is not currently present. Discord may disconnect you quicker.", this);
            }

            this.ws = new WebSocket(this.resumeURL ?? await this.client.shards["_gatewayURLForShard"](this), this.client.shards.options.ws);
        } else {
            this.ws = new WebSocket(await this.client.shards["_gatewayURLForShard"](this), this.client.shards.options.ws);
        }

        /* eslint-disable @typescript-eslint/unbound-method, @typescript-eslint/no-misused-promises */
        this.ws.on("close", this.onWSClose);
        this.ws.on("error", this.onWSError);
        this.ws.on("message", this.onWSMessage);
        this.ws.on("open", this.onWSOpen);
        /* eslint-enable @typescript-eslint/unbound-method, @typescript-eslint/no-misused-promises */

        this._connectTimeout = setTimeout(() => {
            if (this.connecting) {
                this.disconnect(undefined, new Error("Connection timeout."));
            }
        }, this.client.shards.options.connectionTimeout);
    }

    private onPacket(packet: Types.GatewayRaw.AnyReceivePacket): void {
        if ("s" in packet && packet.s) {
            if (packet.s > this.sequence + 1 && this.ws && this.status !== "resuming") {
                this.client.emit("warn", `Non-consecutive sequence (${this.sequence} -> ${packet.s})`, this);
            }

            this.sequence = packet.s;
        }

        switch (packet.op) {
            case GatewayOPCodes.DISPATCH: {
                this.client.emit("packet", packet, this);
                this.manager.dispatcher["handle"](packet, this);
                break;
            }

            case GatewayOPCodes.HEARTBEAT: {
                this.heartbeat(true);
                break;
            }

            case GatewayOPCodes.INVALID_SESSION: {
                if (packet.d) {
                    this.client.emit("warn", "Session Invalidated. Session may be resumable, attempting to resume..", this);
                    this.resume();
                } else {
                    this.sequence = 0;
                    this.sessionID = null;
                    this.client.emit("warn", "Session Invalidated. Session is not resumable, requesting a new session..", this);
                    this.identify();
                }
                break;
            }

            case GatewayOPCodes.RECONNECT: {
                this.client.emit("debug", "Reconnect requested by Discord.", this);
                this.disconnect(true);
                break;
            }

            case GatewayOPCodes.HELLO: {
                if (this._heartbeatInterval) {
                    clearInterval(this._heartbeatInterval);
                }
                this._heartbeatInterval = setInterval(() => { this.heartbeat(false); }, packet.d.heartbeat_interval);

                this.connecting = false;
                if (this._connectTimeout) {
                    clearTimeout(this._connectTimeout);
                }
                this._connectTimeout = null;
                if (this.sessionID) {
                    this.resume();
                } else {
                    this.identify();
                    this.heartbeat();
                }

                this.client.emit("hello", packet.d.heartbeat_interval, this);
                break;
            }

            case GatewayOPCodes.HEARTBEAT_ACK: {
                this.lastHeartbeatAck = true;
                this.lastHeartbeatReceived = Date.now();
                this.latency = this.lastHeartbeatReceived - this.lastHeartbeatSent;
                if (isNaN(this.latency)) {
                    this.latency = Infinity;
                }
                break;
            }

            default: {
                this.client.emit("warn", `Unrecognized gateway packet opcode ${(packet as { op: number }).op}: ${JSON.stringify(packet)}`, this);
            }
        }
    }

    private async onWSClose(code: number, r: Buffer): Promise<void> {
        const reason = r.toString();
        let err: Error | undefined;
        let reconnect: boolean | undefined;
        if (code) {
            this.client.emit("debug", `${code === 1000 ? "Clean" : "Unclean"} WS close: ${code}: ${reason}`, this);
            switch (code) {
                case 1001: {
                    err = new GatewayError("CloudFlare WebSocket proxy restarting.", code);
                    break;
                }
                case 1006: {
                    err = new GatewayError("Connection reset by peer. This is a network issue. If you are concerned, talk to your ISP or host.", code);
                    break;
                }
                case GatewayCloseCodes.UNKNOWN_OPCODE: {
                    err = new GatewayError("Gateway received an unknown opcode.", code);
                    break;
                }

                case GatewayCloseCodes.DECODE_ERROR: {
                    err = new GatewayError("Gateway received an improperly encoded packet.", code);
                    break;
                }

                case GatewayCloseCodes.NOT_AUTHENTICATED: {
                    err = new GatewayError("Gateway received a packet before authentication.", code);
                    this.sessionID = null;
                    break;
                }

                case GatewayCloseCodes.AUTHENTICATION_FAILED: {
                    err = new GatewayError("Authentication failed.", code);
                    this.sessionID = null;
                    reconnect = false;
                    this.client.emit("error", new Error(`Invalid Token: ${this._token}`));
                    break;
                }

                case GatewayCloseCodes.ALREADY_AUTHENTICATED: {
                    err = new GatewayError("Gateway received an authentication attempt while already authenticated.", code);
                    break;
                }

                case GatewayCloseCodes.INVALID_SEQUENCE: {
                    err = new GatewayError("Gateway received an invalid sequence.", code);
                    this.sequence = 0;
                    break;
                }

                case GatewayCloseCodes.RATE_LIMITED: {
                    err = new GatewayError("Gateway connection was ratelimited.", code);
                    break;
                }

                case GatewayCloseCodes.INVALID_SHARD: {
                    err = new GatewayError("Invalid sharding specified.", code);
                    this.sessionID = null;
                    reconnect = false;
                    break;
                }

                case GatewayCloseCodes.SHARDING_REQUIRED: {
                    err = new GatewayError("Shard would handle too many guilds (>2500 each).", code);
                    this.sessionID = null;
                    reconnect = false;
                    break;
                }

                case GatewayCloseCodes.INVALID_API_VERSION: {
                    err = new GatewayError("Invalid API version.", code);
                    this.sessionID = null;
                    reconnect = false;
                    break;
                }

                case GatewayCloseCodes.INVALID_INTENTS: {
                    err = new GatewayError("Invalid intents specified.", code);
                    this.sessionID = null;
                    reconnect = false;
                    break;
                }

                case GatewayCloseCodes.DISALLOWED_INTENTS: {
                    const disallowed = this.client.shards.options.lookupDisallowedIntents ? await this.client.util.detectMissingPrivilegedIntents() : [];
                    let message = "Disallowed intents specified. Make sure any privileged intents you're trying to access have been enabled in the developer portal.";
                    if (disallowed.length !== 0) {
                        // application should always be present after the call to detectMissingPrivilegedIntents, but just in case it isn't, we don't want to swallow this disallowed intents error with a lib error
                        message = `Disallowed intents specified. You are missing: ${disallowed.join(", ")}. Make sure they are enabled here: https://discord.com/developers/applications/${this.client["_application"]?.id ?? "unknown"}/bot`;
                    }
                    err = new GatewayError(message, code);
                    this.sessionID = null;
                    reconnect = false;
                    break;
                }

                default: {
                    err = new GatewayError(`Unknown close: ${code}: ${reason}`, code);
                    break;
                }
            }

            this.disconnect(reconnect, err);
        }
    }

    private onWSError(err: Error): void {
        this.client.emit("error", err, this);
    }

    private async onWSMessage(data: Data): Promise<void> {
        if (typeof data === "string") {
            data = Buffer.from(data);
        }
        try {
            if (data instanceof ArrayBuffer) {
                if (this.client.shards.options.compress || Erlpack) {
                    data = Buffer.from(data);
                }
            } else if (Array.isArray(data)) {
                data = Buffer.concat(data);
            }

            const buf = data as Buffer;
            if (this.client.shards.options.compress) {
                let result = await this._compressor!.decompress(buf);
                if (result === null) {
                    return;
                }

                if (Erlpack) {
                    this.onPacket(Erlpack.unpack(result) as Types.GatewayRaw.AnyReceivePacket); return;
                } else {
                    // After the valid data, all the remaining octets are filled with zero, so remove them.
                    let last = result.length - 1;
                    if (result[last] === 0) {
                        while (result[last - 1] === 0 && last > 0) last--;
                        result = result.subarray(0, last);
                    }
                    this.onPacket(JSON.parse(String(result)) as Types.GatewayRaw.AnyReceivePacket); return;
                }
            } else if (Erlpack) {
                this.onPacket(Erlpack.unpack(buf) as Types.GatewayRaw.AnyReceivePacket); return;
            } else {
                this.onPacket(JSON.parse(String(buf)) as Types.GatewayRaw.AnyReceivePacket); return;
            }
        } catch (err) {
            this.client.emit("error", err as Error, this);
        }
    }

    private onWSOpen(): void {
        this.status = "handshaking";
        this.client.emit("connect", this);
        this.lastHeartbeatAck = true;
    }

    private async restartGuildCreateTimeout(): Promise<void> {
        if (this._guildCreateTimeout) {
            clearTimeout(this._guildCreateTimeout);
            this._guildCreateTimeout = null;
        }
        if (!this.ready) {
            if (this.client.unavailableGuilds.size === 0) {
                return this.checkReady();
            }

            // eslint-disable-next-line @typescript-eslint/no-misused-promises
            this._guildCreateTimeout = setTimeout(this.checkReady.bind(this), this.client.shards.options.guildCreateTimeout);
        }
    }

    private sendPresenceUpdate(): void {
        this.send(GatewayOPCodes.PRESENCE_UPDATE, {
            activities: this.presence.activities,
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-conversion
            afk: !!this.presence.afk,
            since: this.presence.status === "idle" ? Date.now() : null,
            status: this.presence.status,
        });
    }

    /** Connect this shard. */
    async connect(): Promise<void> {
        if (this.ws && this.ws.readyState !== WebSocket.CLOSED) {
            this.client.emit("error", new Error("Shard#connect called while existing connection is established."), this);
            return;
        }
        ++this.connectAttempts;
        this.connecting = true;
        await this.initialize();
    }

    disconnect(reconnect = this.client.shards.options.autoReconnect, error?: Error): void {
        if (!this.ws) {
            return;
        }

        if (this._heartbeatInterval) {
            clearInterval(this._heartbeatInterval);
            this._heartbeatInterval = null;
        }

        if (this.ws.readyState !== WebSocket.CLOSED) {
            this.ws.removeAllListeners();
            try {
                if (reconnect && this.sessionID) {
                    if (this.ws.readyState === WebSocket.OPEN) {
                        this.client.emit("debug", `Closing websocket (state: ${this.ws.readyState})`, this);
                        this.ws.terminate();
                    } else {
                        this.ws.close(4999, "Reconnect");
                    }
                } else {
                    this.ws.close(1000, "Normal Close");
                }
            } catch (err) {
                this.client.emit("error", err as Error, this);
            }
        }

        this.ws = null;
        this.reset();

        if (error) {
            if (error instanceof GatewayError && [1001, 1006].includes(error.code)) {
                this.client.emit("debug", error.message, this);
            } else {
                this.client.emit("error", error, this);
            }
        }

        this.emit("disconnect", error);

        if (this.sessionID && this.connectAttempts >= this.client.shards.options.maxReconnectAttempts) {
            this.client.emit("debug", `Automatically invalidating session due to excessive resume attempts | Attempt ${this.connectAttempts}`, this);
            this.sessionID = null;
        }

        if (reconnect) {
            if (this.sessionID) {
                this.client.emit("debug", `Immediately reconnecting for potential resume | Attempt ${this.connectAttempts}`, this);
                this.client.shards["_connect"](this);
            } else {
                this.client.emit("debug", `Queueing reconnect in ${this.reconnectInterval}ms | Attempt ${this.connectAttempts}`, this);
                setTimeout(() => {
                    this.client.shards["_connect"](this);
                }, this.reconnectInterval);
                this.reconnectInterval = Math.min(Math.round(this.reconnectInterval * (Math.random() * 2 + 1)), 30000);
            }
        } else {
            this.hardReset();
        }
    }

    /**
     * Edit this shard's status.
     * @param status The status.
     * @param activities An array of activities.
     */
    async editStatus(status: Types.Gateway.SendStatuses, activities: Array<Types.Gateway.BotActivity> = []): Promise<void> {
        this.presence.status = status;
        this.presence.activities = activities;
        this.sendPresenceUpdate();
    }

    hardReset(): void {
        this.reset();

        for (const [guildID, voiceAdapter] of this.client.voiceAdapters) {
            if (this.client.shards["_forGuild"](guildID)?.id === this.id) {
                voiceAdapter.destroy();
            }
        }
        this.sequence = 0;
        this.sessionID = null;
        this.reconnectInterval = 1000;
        this.connectAttempts = 0;
        this.ws = null;
        this._heartbeatInterval = null;
        this._guildCreateTimeout = null;
        this.presence = structuredClone(this.client.shards.options.presence);
        this.resumeURL = null;
    }

    heartbeat(requested = false): void {
        // discord/discord-api-docs#1619
        if (this.status === "resuming" || this.status === "identifying") {
            return;
        }
        if (!requested) {
            if (!this.lastHeartbeatAck) {
                this.client.emit("debug", "Heartbeat timeout; " + JSON.stringify({
                    lastReceived: this.lastHeartbeatReceived,
                    lastSent: this.lastHeartbeatSent,
                    interval: this._heartbeatInterval,
                    status: this.status,
                    timestamp: Date.now(),
                }), this);
                this.disconnect(undefined, new Error("Server didn't acknowledge previous heartbeat, possible lost connection.")); return;
            }
            this.lastHeartbeatAck = false;
        }
        this.lastHeartbeatSent = Date.now();
        this.send(GatewayOPCodes.HEARTBEAT, this.sequence, true);
    }

    identify(): void {
        const data = {
            token: this._token,
            properties: this.client.shards.options.connectionProperties,
            compress: this.client.shards.options.compress,
            large_threshold: this.client.shards.options.largeThreshold,
            shard: [this.id, this.client.shards.options.maxShards],
            presence: this.presence,
            intents: this.client.shards.options.intents,
            capabilities: this.client.shards.options.capabilities,
        };
        this.send(GatewayOPCodes.IDENTIFY, data);
    }

    [inspect.custom](): this {
        return Base.prototype[inspect.custom].call(this) as never;
    }

    /**
     * Request extended channel info for a guild.
     * @param guildID The ID of the guild.
     * @param options The options.
     */
    async requestChannelInfo(guildID: string, options: Types.Gateway.RequestChannelInfoOptions): Promise<Array<Types.Gateway.ChannelInfoWithChannel>> {
        const opts = {
            guild_id: guildID,
            fields: options.fields,
            nonce: randomBytes(16).toString("hex"),
        };
        this.send(GatewayOPCodes.REQUEST_CHANNEL_INFO, opts);
        return new Promise<Array<Types.Gateway.ChannelInfoWithChannel>>((resolve, reject) => this._requestChannelInfoPromise[opts.nonce] = {
            guildID,
            channels: [],
            timeout: setTimeout(() => {
                resolve(this._requestChannelInfoPromise[opts.nonce].channels);
                delete this._requestChannelInfoPromise[opts.nonce];
            }, options.timeout ?? this.client.rest.options.requestTimeout),
            resolve,
            reject,
        });
    }

    /**
     * Request the members of a guild. Requesting all members is ratelimited by Discord to once per guild every 30 seconds, and rejects with a {@link Errors~RateLimitedError | RateLimitedError} if exceeded.
     * @param guildID The ID of the guild to request the members of.
     * @param options The options for requesting the members.
     */
    async requestGuildMembers(guildID: string, options?: Types.Gateway.RequestGuildMembersOptions): Promise<Array<Member>> {
        return this._requestGuildMembers(guildID, options, false);
    }

    /**
     * Request soundboard sounds for a guild.
     * @param guildID The ID of the guild.
     * @param options The options.
     */
    async requestSoundboardSounds(guildID: string, options?: Types.Gateway.RequestSoundboardSoundsOptions): Promise<Array<Soundboard>> {
        const opts = {
            guild_ids: [guildID],
            nonce: randomBytes(16).toString("hex"),
        };
        this.send(GatewayOPCodes.REQUEST_SOUNDBOARD_SOUNDS, opts);
        return new Promise((resolve, reject) => this._requestSoundboardSoundsPromise[opts.nonce] = {
            guildID,
            soundboardSounds: [],
            timeout: setTimeout(() => {
                resolve(this._requestSoundboardSoundsPromise[opts.nonce].soundboardSounds);
                delete this._requestSoundboardSoundsPromise[opts.nonce];
            }, options?.timeout ?? this.client.rest.options.requestTimeout),
            resolve,
            reject,
        });
    }

    reset(): void {
        this.connecting = false;
        this.ready = false;
        this.preReady = false;
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        if (this._requestMembersPromise !== undefined) {
            for (const guildID in this._requestMembersPromise) {
                // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
                if (!this._requestMembersPromise[guildID]) {
                    continue;
                }

                clearTimeout(this._requestMembersPromise[guildID].timeout);
                this._requestMembersPromise[guildID].resolve(this._requestMembersPromise[guildID].members);
            }
        }

        this._requestMembersPromise = {};
        this._getAllUsersRequests = new Map();
        this._guildsReceived = false;
        this.latency = Infinity;
        this.lastHeartbeatAck = true;
        this.lastHeartbeatReceived = 0;
        this.lastHeartbeatSent = 0;
        this.status = "disconnected";
        if (this._connectTimeout) {
            clearTimeout(this._connectTimeout);
        }
        this._connectTimeout = null;
        // ratelimits are per connection, so a new connection gets fresh buckets
        this.globalBucket = new Bucket(120, 60000, { reservedTokens: 5 });
        this.presenceUpdateBucket = new Bucket(5, 20000);
    }

    resume(): void {
        this.status = "resuming";
        this.send(GatewayOPCodes.RESUME, {
            token: this._token,
            session_id: this.sessionID,
            seq: this.sequence,
        });
    }

    send(op: GatewayOPCodes, data: unknown, priority = false, low = false): void {
        const ws = this.ws;
        if (ws?.readyState === WebSocket.OPEN) {
            let i = 0, waitFor = 1;
            const func = (): void => {
                // anything still queued from an old connection is dropped, or it could be sent before identify on the new one
                if (++i >= waitFor && this.ws === ws && ws.readyState === WebSocket.OPEN) {
                    const d: string | Buffer = Erlpack ? Erlpack.pack({ op, d: data }) : JSON.stringify({ op, d: data });
                    ws.send(d);
                    if (typeof data === "object" && data && "token" in data) {
                        (data as { token: string }).token = "[REMOVED]";
                    }
                    this.client.emit("debug", JSON.stringify({ op, d: data }), this);
                }
            };
            if (op === GatewayOPCodes.PRESENCE_UPDATE) {
                ++waitFor;
                this.presenceUpdateBucket.queue(func, priority);
            }
            this.globalBucket.queue(func, priority, low);
        }
    }

    override toString(): string {
        return Base.prototype.toString.call(this);
    }

    /**
     * Update the voice state of this shard.
     * @param guildID The ID of the guild to update the voice state of.
     * @param channelID The ID of the voice channel to join. Null to disconnect.
     * @param options The options for updating the voice state.
     */
    updateVoiceState(guildID: string, channelID: string | null, options?: Types.Gateway.UpdateVoiceStateOptions): void {
        this.send(GatewayOPCodes.VOICE_STATE_UPDATE, {
            channel_id: channelID,
            guild_id: guildID,
            self_deaf: options?.selfDeaf ?? false,
            self_mute: options?.selfMute ?? false,
        });
    }
}
