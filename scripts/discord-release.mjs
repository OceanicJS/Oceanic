// Posts a release's notes to Discord. Expects the TAG, CHANNEL_ID, DISCORD_TOKEN, and GITHUB_REPOSITORY env variables.
// Pass --dry-run to print the messages instead of sending them.
import { setTimeout as sleep } from "node:timers/promises";

const { TAG, CHANNEL_ID, DISCORD_TOKEN, GITHUB_REPOSITORY = "OceanicJS/Oceanic", GITHUB_TOKEN } = process.env;
const dryRun = process.argv.includes("--dry-run");
// the limit for all text displays in a message, normal content is limited to 2000
const MAX_LENGTH = 4000;
const TEXT_DISPLAY = 10;
const IS_COMPONENTS_V2 = 1 << 15;

if (!TAG || (!dryRun && (!CHANNEL_ID || !DISCORD_TOKEN))) {
    throw new Error("TAG, CHANNEL_ID, and DISCORD_TOKEN are required");
}

function stripCommits(body) {
    return body
        .replaceAll("\r\n", "\n")
        .replaceAll(/(?:, )?(?<![\w/])[\da-f]{40}\b/g, "")
        .replaceAll("(, ", "(")
        .replaceAll(/ ?\(\)/g, "")
        .trim();
}

// splits before headings if that doesn't leave a short message, otherwise between lines
function split(text) {
    const messages = [];
    while (text.length > MAX_LENGTH) {
        const part = text.slice(0, MAX_LENGTH + 1);
        let index = part.lastIndexOf("\n## ");
        if (index < MAX_LENGTH / 2) index = part.lastIndexOf("\n");
        if (index <= 0) index = MAX_LENGTH;
        messages.push(text.slice(0, index).trim());
        text = text.slice(index).trim();
    }
    messages.push(text);
    return messages;
}

async function discord(path, body) {
    for (let attempt = 1; ; attempt++) {
        const res = await fetch(`https://discord.com/api/v10${path}`, {
            method: "POST",
            headers: {
                "Authorization": `Bot ${DISCORD_TOKEN}`,
                ...(body && { "Content-Type": "application/json" }),
                "User-Agent": `DiscordBot (https://github.com/${GITHUB_REPOSITORY}, 1.0.0)`,
            },
            body: JSON.stringify(body),
        });
        if (res.status === 429 && attempt < 5) {
            const { retry_after: retryAfter } = await res.json();
            await sleep(retryAfter * 1000);
            continue;
        }
        if (!res.ok) {
            throw new Error(`${res.status} on POST ${path}: ${await res.text()}`);
        }
        return res.json();
    }
}

const res = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/releases/tags/${encodeURIComponent(TAG)}`, {
    headers: GITHUB_TOKEN ? { Authorization: `Bearer ${GITHUB_TOKEN}` } : {},
});
if (!res.ok) {
    throw new Error(`Failed to get release ${TAG}: ${res.status} ${await res.text()}`);
}
const release = await res.json();
const version = TAG.replace(/^v/, "");
const messages = split([
    `# ${version} Released`,
    stripCommits(release.body ?? ""),
    "",
    `[Github Release](<${release.html_url}>)`,
    `[NPM](<https://www.npmjs.com/package/oceanic.js/v/${version}>)`,
    `[Documentation](<https://docs.oceanic.ws/${TAG}>)`,
].join("\n"));

for (const content of messages) {
    if (dryRun) {
        console.log(`--- ${content.length} characters\n${content}`);
        continue;
    }
    const message = await discord(`/channels/${CHANNEL_ID}/messages`, {
        allowed_mentions: { parse: [] },
        components: [{ type: TEXT_DISPLAY, content }],
        flags: IS_COMPONENTS_V2,
    });
    console.log(`Sent ${message.id}`);
    // publishes the message to servers following the channel
    await discord(`/channels/${CHANNEL_ID}/messages/${message.id}/crosspost`);
}
