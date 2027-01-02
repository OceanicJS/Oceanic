/** @module ShardManager */
import {
    AllIntents,
    AllNonPrivilegedIntents,
    type ApplicationFlags,
    GatewayCapabilities,
    GATEWAY_VERSION,
    Intents,
    PrivilegedIntentMapping,
} from "../Constants";
import Collection from "../util/Collection";
import { DependencyError } from "../util/Errors";

import CompressionConfigs from "./compression/config";
import Dispatcher from "./Dispatcher";
import Shard from "./Shard";

import type Client from "../Client";
import type * as Types from "../types/namespaced";

/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-require-imports */
// @ts-ignore
let Erlpack: typeof import("erlpack") | undefined;
try {
    Erlpack = require("erlpack");
// eslint-disable-next-line no-empty
} catch {}
/* eslint-enable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-require-imports */

/** A manager for all the client's shards. */
export default class ShardManager extends Collection<number, Shard> {
    private _buckets: Record<number, number>;
    private _connectQueue: Array<Shard>;
    private _connectTimeout: NodeJS.Timeout | null;
    private _gatewayURL?: string;
    client!: Client;
    connected = false;
    dispatcher!: Dispatcher;
    options: Types.Gateway.ShardManagerInstanceOptions;
    constructor(client: Client, options: Types.Gateway.GatewayOptions = {}) {
        super();
        Object.defineProperty(this, "client", {
            value: client,
            writable: false,
            enumerable: false,
            configurable: false,
        });

        this._buckets = {};
        this._connectQueue = [];
        this._connectTimeout = null;
        this.options = {
            autoReconnect: options.autoReconnect ?? true,
            capabilities: typeof options.capabilities === "number" ? options.capabilities : 0,
            compress: options.compress ?? false,
            compressLibrary: options.compressLibrary ?? null,
            connectionProperties: {
                browser: options.connectionProperties?.browser ?? "Oceanic",
                device: options.connectionProperties?.device ?? "Oceanic",
                os: options.connectionProperties?.os ?? process.platform,
            },
            concurrency: options.concurrency === "auto" || (options.concurrency && options.concurrency < 1) ? -1 : options.concurrency ?? -1,
            connectionTimeout: options.connectionTimeout ?? 30000,
            dispatcher: {
                blacklist: options.dispatcher?.blacklist ?? null,
                whitelist: options.dispatcher?.whitelist ?? null,
            },
            firstShardID: options.firstShardID && options.firstShardID < 0 ? 0 : options.firstShardID ?? 0,
            getAllUsers: options.getAllUsers ?? false,
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            override: options.override as Types.Gateway.ShardManagerInstanceOptions["override"] ?? {
                appendQuery: true,
                gatewayURLIsResumeURL: false,
                timeBetweenShardConnects: 5000,
            },
            guildCreateTimeout: options.guildCreateTimeout ?? 2000,
            intents: typeof options.intents === "number" ? options.intents : 0,
            largeThreshold: options.largeThreshold ?? 250,
            lastShardID: options.lastShardID ?? -1,
            lookupDisallowedIntents: options.lookupDisallowedIntents ?? false,
            maxReconnectAttempts: options.maxReconnectAttempts ?? Infinity,
            maxResumeAttempts: options.maxResumeAttempts ?? 10,
            maxShards: options.maxShards === undefined || options.maxShards === "auto" || options.maxShards < 1 ? -1 : options.maxShards,
            presence: {
                activities: options.presence?.activities ?? [],
                afk: options.presence?.afk ?? false,
                status: options.presence?.status ?? "online",
            },
            reconnectDelay: options.reconnectDelay ?? ((lastDelay, attempts): number => Math.pow(attempts + 1, 0.7) * 20000),
            removeDisallowedIntents: options.removeDisallowedIntents ?? false,
            seedVoiceConnections: options.seedVoiceConnections ?? false,
            shardIDs: options.shardIDs ?? [],
            waitForAllUsers: options.waitForAllUsers ?? false,
            ws: options.ws ?? {},
        };

        if (this.options.compress) {
            const types = Object.keys(CompressionConfigs);
            if (!types.includes(this.options.compress)) {
                throw new Error(`Invalid compress type: ${this.options.compress}`);
            }

            if (this.options.compressLibrary) {
                const config = CompressionConfigs[this.options.compress].find(cnf => cnf.name === this.options.compressLibrary);
                if (!config) {
                    throw new Error(`Invalid library "${this.options.compressLibrary}" for ${this.options.compress}`);
                }

                if (!config.check(client)) {
                    throw config.getError();
                }
            } else {
                const available = CompressionConfigs[this.options.compress] ?? [];
                const usable = available.find(av => av.check(client));
                if (!usable) {
                    throw new DependencyError(`Unable to find a usable ${this.options.compress} compressor`);
                }
                this.options.compressLibrary = usable.name;
            }
        }

        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        this.options.override.appendQuery ??= (this.options.override.getBot === undefined && this.options.override.url === undefined);
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        this.options.override.gatewayURLIsResumeURL ??= (this.options.override.getBot !== undefined || this.options.override.url !== undefined);
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        this.options.override.timeBetweenShardConnects ??= 5000;
        if (this.options.lastShardID === -1 && this.options.maxShards !== -1) {
            this.options.lastShardID = this.options.maxShards - 1;
        }

        if (!Array.isArray(this.options.shardIDs)) {
            this.options.shardIDs = [];
        }

        if (Object.hasOwn(options, "intents")) {
            if (Array.isArray(options.intents)) {
                let bitmask = 0;
                for (const intent of options.intents) {
                    if (typeof intent === "number") {
                        bitmask |= intent;
                        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
                    } else if (Intents[intent as keyof typeof Intents]) {
                        bitmask |= Intents[intent as keyof typeof Intents];
                    } else {
                        if (intent === "ALL") {
                            bitmask = AllIntents;
                            break;
                        } else if (intent === "ALL_NON_PRIVILEGED") {
                            bitmask |= AllNonPrivilegedIntents;
                            continue;
                        }
                        client.emit("warn", `Unknown intent: ${intent}`);
                    }
                }

                this.options.intents = bitmask;
            }
        } else {
            this.options.intents = AllNonPrivilegedIntents;
        }

        if (Array.isArray(options.capabilities)) {
            let bitmask = 0;
            for (const capability of options.capabilities) {
                if (typeof capability === "number") {
                    bitmask |= capability;
                    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
                } else if (GatewayCapabilities[capability]) {
                    bitmask |= GatewayCapabilities[capability];
                } else {
                    client.emit("warn", `Unknown gateway capability: ${capability as string}`);
                }
            }

            this.options.capabilities = bitmask;
        }

        if (this.options.getAllUsers && !(this.options.intents & Intents.GUILD_MEMBERS)) {
            throw new TypeError("Guild members cannot be requested without the GUILD_MEMBERS intent");
        }

        Object.defineProperty(this, "dispatcher", {
            value: new Dispatcher(this),
            writable: false,
            enumerable: false,
            configurable: false,
        });
    }

    private _connect(shard: Shard): void {
        this._connectQueue.push(shard);
        this.tryConnect();
    }

    private async _gatewayURLForShard(shard: Shard): Promise<string> {
        if (this.options.override.url !== undefined) {
            return this.options.override.url(shard, this.options.shardIDs.length);
        }

        if (this._gatewayURL) {
            return this._gatewayURL;
        }

        // how did we manage to get all the way to connecting without gatewayURL being set?
        return (this._gatewayURL = (await (this.options.override.getBot?.() ?? this.client.rest.getBotGateway())).url);
    }

    private _ready(id: number): void {
        const mod = id % this.options.concurrency;
        const rateLimitKey = isNaN(mod) ? 0 : mod;
        this._buckets[rateLimitKey] = Date.now();

        this.tryConnect();
    }

    private _resetConnectQueue(): void {
        this._connectQueue = [];
    }

    async connect(): Promise<void> {
        if (this.connected) {
            throw new Error("Already connected.");
        }

        let url: string | null, data: Types.Gateway.GetBotGatewayResponse | undefined;
        const overrideURL = (this.options.override.getBot ?? this.options.override.url) !== undefined;
        try {
            if (this.options.maxShards === -1 || this.options.concurrency === -1) {
                data = await (this.options.override.getBot?.() ?? this.client.rest.getBotGateway());
                url = data.url;
            } else {
                url = overrideURL ? null : (await this.client.rest.getGateway()).url;
            }
        } catch (err) {
            throw new TypeError("Failed to get gateway information.", { cause: err as Error });
        }
        if (url && this.options.override.appendQuery) {
            if (url.includes("?")) {
                url = url.slice(0, url.indexOf("?"));
            }
            if (!url.endsWith("/")) {
                url += "/";
            }
        }

        if (this.options.removeDisallowedIntents && PrivilegedIntentMapping.some(([intent]) => (this.options.intents & intent) === intent)) {
            const { flags } = await this.client.rest.applications.getCurrent();
            const check = (intent: Intents, allowed: Array<ApplicationFlags>): void => {
                if ((this.options.intents & intent) === intent && !allowed.some(flag => (flags & flag) === flag)) {
                    this.client.emit("warn", `removeDisallowedIntents is enabled, and ${Intents[intent]} was included but not found to be allowed. It has been removed.`);
                    this.options.intents &= ~intent;
                }
            };
            for (const [intent, allowed] of PrivilegedIntentMapping) {
                check(intent, allowed);
            }
        }

        if (url && this.options.override.appendQuery) {
            url += `?v=${GATEWAY_VERSION}&encoding=${Erlpack ? "etf" : "json"}`;
            if (this.options.compress) {
                const type = this.options.compress === "zstd-stream" ? "zstd-stream" : "zlib-stream";
                url += `&compress=${type}`;
            }
            this._gatewayURL = url;
        }

        if (this.options.maxShards === -1) {
            if (!data?.shards) {
                throw new TypeError("AutoSharding failed, missing required information from Discord.");
            }
            this.options.maxShards = data.shards;
            if (this.options.lastShardID === -1) {
                this.options.lastShardID = data.shards - 1;
            }
        }

        if (this.options.concurrency === -1) {
            if (!data) {
                throw new TypeError("AutoConcurrency failed, missing required information from Discord.");
            }
            this.options.concurrency = data.sessionStartLimit.maxConcurrency;
        }

        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        if (this.options.shardIDs.length === 0 && this.options.firstShardID !== undefined && this.options.lastShardID !== undefined) {
            for (let i = this.options.firstShardID; i <= this.options.lastShardID; i++) {
                this.options.shardIDs.push(i);
            }
        }

        this.connected = true;
        for (const id of this.options.shardIDs) {
            this.spawn(id);
        }
    }

    /**
     * Disconnect all shards.
     * @param reconnect If shards should be reconnected. Defaults to {@link Types/Gateway~GatewayOptions#autoReconnect | GatewayOptions#autoReconnect}
     */
    disconnect(reconnect = this.options.autoReconnect): void {
        if (!reconnect) {
            this.connected = false;
            this._resetConnectQueue();
        }

        this.client.ready = false;
        for (const [,shard] of this) shard.disconnect(reconnect);
        this.client.time.reset();
    }

    /**
     * Get the shard for a guild.
     * @param guildID The ID of the guild to get the shard of.
     */
    forGuild(guildID: string): Shard | undefined {
        if (this.options.maxShards === -1) {
            return undefined;
        }

        const map = this.client.guildShardMap.get(guildID);
        if (map) return this.get(map);

        const id = Number((BigInt(guildID) >> 22n) % BigInt(this.options.maxShards));
        return this.get(id);
    }

    spawn(id: number): void {
        let shard = this.get(id);
        if (!shard) {
            const newShard = shard = new Shard(id, this);
            this.set(id, newShard);
            newShard
                .on("ready", () => {
                    this.client.time.set("ready", Date.now());
                    this.client.emit("shardReady", newShard);
                    if (this.client.ready) {
                        return;
                    }
                    for (const other of this.values()) {
                        if (!other.ready) {
                            return;
                        }
                    }

                    this.client.ready = true;
                    this.client.emit("ready");
                })
                .on("resume", () => {
                    this.client.time.set("resume", Date.now());
                    this.client.emit("shardResume", newShard);
                    if (this.client.ready) {
                        return;
                    }
                    for (const other of this.values()) {
                        if (!other.ready) {
                            return;
                        }
                    }

                    this.client.ready = true;
                    this.client.emit("ready");
                })
                .on("disconnect", (error) => {
                    this.client.time.set("disconnect", Date.now());
                    this.client.emit("shardDisconnect", error, newShard);
                    for (const other of this.values()) {
                        if (other.ready) {
                            return;
                        }
                    }

                    this.client.ready = false;
                    this.client.emit("disconnect");
                })
                .on("preReady", () => {
                    this.client.time.set("preReady", Date.now());
                    this.client.emit("shardPreReady", newShard);
                });
        }

        if (shard.status === "disconnected") {
            this._connect(shard);
        }
    }

    tryConnect(): void {
        if (this._connectQueue.length === 0) {
            return;
        }

        for (const shard of this._connectQueue) {
            const mod = shard.id % this.options.concurrency;
            const rateLimitKey = isNaN(mod) ? 0 : mod;
            const lastConnect = this._buckets[rateLimitKey] ?? 0;
            if (!shard.sessionID && Date.now() - lastConnect < this.options.override.timeBetweenShardConnects) {
                continue;
            }

            if (this.some(s => s.connecting && ((s.id % this.options.concurrency) || 0) === rateLimitKey)) {
                continue;
            }
            this.client.time.set("connect", Date.now());
            void shard.connect();
            this._buckets[rateLimitKey] = Date.now();
            this._connectQueue.splice(this._connectQueue.findIndex(s => s.id === shard.id), 1);
        }
        if (!this._connectTimeout && this._connectQueue.length !== 0) {
            this._connectTimeout = setTimeout(() => {
                this._connectTimeout = null;
                this.tryConnect();
            }, 500);
        }
    }
}
