/** @module Errors */

import { inspect } from "node:util";

import type Client from "../Client";
import type { IntentNames } from "../Constants";

/** An error that is thrown when we encounter an error, and no `error` listeners are present. */
export class UncaughtError extends Error {
    override name = "UncaughtError";
    constructor(error: Error | string) {
        super("Uncaught 'error' event", { cause: error });
    }
}

/** An error ancountered when an object is unexpectedly not cached. */
export class UncachedError extends Error {
    override name = "UncachedError";
    constructor(...args: [message: string] | [clazz: object, property: string, intent: IntentNames, client?: Client]) {
        let message: string;
        if (args.length === 1) {
            [message] = args;
        } else {
            const [clazz, property, intent, client] = args;
            message = client?.options.restMode ? `${clazz.constructor.name}#${property} is not present in rest mode.` : `${clazz.constructor.name}#${property} is not present if you don't have the ${intent} intent.`;
        }

        super(message);
    }
}

/** An error encountered within {@link InteractionOptionsWrapper | InteractionOptionsWrapper} & {@link SelectMenuValuesWrapper | SelectMenuValuesWrapper}. */
export class WrapperError extends Error {
    override name = "WrapperError";
    constructor(message: string) {
        super(message);
    }
}

/** An error encountered when a needed dependency is missing. */
export class DependencyError extends Error {
    override name = "DependencyError";
    constructor(message: string) {
        super(message);
    }
}

/** A gateway error. */
export class GatewayError extends Error {
    code: number;
    override name = "GatewayError";
    constructor(message: string, code: number) {
        super(message);
        this.code = code;
    }
}

export class RateLimitedError extends Error {
    delay: number;
    override name = "RateLimitedError";
    constructor(message: string, delay: number) {
        super(message);
        this.delay = delay;
    }
}

export class NotImplementedError extends Error {
    override name = "NotImplementedError";
    constructor(message = "Not implemented") {
        super(message);
    }
}

export class FrozenModificationError extends Error {
    override name = "FrozenModificationError";
    /** The type of modification that was attempted. */
    operation?: "set" | "delete" | "define";
    /** The full path to the modified property, from the root of the frozen object. */
    path?: string;
    property: string | symbol;
    constructor(detail: string | undefined, prop: string | symbol, operation?: "set" | "delete" | "define", path?: string, value?: unknown) {
        let message = "An attempt was made to modify a frozen object";
        if (operation) {
            const target = path ?? String(prop);
            message += operation === "set" ? ` (set ${target} to ${inspect(value, { depth: 1, breakLength: Infinity, maxStringLength: 100 })})` : ` (${operation} ${target})`;
        }
        if (detail) {
            message += `: ${detail}`;
        }
        super(message);
        this.operation = operation;
        this.path = path;
        this.property = prop;
    }
}
