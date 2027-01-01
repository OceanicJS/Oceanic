# Contributing

Check the existing [pull requests](https://github.com/OceanicJS/Oceanic/pulls) and [issues](https://github.com/OceanicJS/Oceanic/issues) before starting. If you want to add a feature that isn't directly related to Discord's API, talk to us on [Discord](https://discord.gg/xZ4AhdYrf9) first.

## Setup

You need Node.js 22.15.0 or higher and [pnpm](https://pnpm.io/installation). Run `pnpm install` to install the dependencies and build the library.

| Command | Description |
| --- | --- |
| `pnpm run lint` | Check for lint errors. `pnpm run lint:fix` fixes what it can. |
| `pnpm run test:build` | Build the library. |
| `pnpm run test:esm` | Check that the built library can be imported as ESM. |
| `pnpm run test:docs` | Build the documentation. |
| `pnpm run test:doc-links` | Check the links to external documentation. |
| `pnpm test` | Run everything above, except `test:doc-links`. |

## Guidelines

* Pull requests should always target the `dev` branch.
* Do not duplicate an existing pull request, even if it looks abandoned.
* Do not resubmit a feature that has already been rejected.
* You need to understand TypeScript and its type system to contribute.
* All checks must pass before a pull request is merged. If one fails, try to work out why.
* Do not open pull requests that only fix a few words in the docs. Point them out on Discord and we will get to them.
* Keep pull requests relatively small and targeted, don't change half the codebase in one pull request.
* Don't be hostile.

## AI Disclosure

If you used AI (Claude, Copilot, ChatGPT, etc.) for any part of a contribution, you must say so. This applies to code, tests, documentation, and the text of issues, pull requests, and reviews.

* State which tool you used and what you used it for in the pull request or issue description. For example: "Claude Code wrote the tests, I wrote the rest."
* Basic editor autocomplete, spelling/grammar fixes, and translation do not need to be disclosed.
* If you start using AI after opening a pull request, update the description.
* You are responsible for everything you submit. Read it, test it, and be able to explain it without deferring to the AI.
* Check anything related to Discord's API against the actual documentation or behavior. AI tools will often make up fields and endpoints.

Using AI won't get your contribution rejected by itself, but not disclosing it can. If we believe AI was used and not disclosed, we may ask you about it, and may close the pull request or issue.
