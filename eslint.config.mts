import baseConfig from "@uwu-codes/eslint-config";
import { defineConfig } from "eslint/config";
import importNewlines from "eslint-plugin-import-newlines";
import jsdoc from "eslint-plugin-jsdoc";

import noMaybeThenableComparison from "./eslint-rules/no-maybe-thenable-comparison.mts";

const files = ["**/*.ts", "**/*.mts", "**/*.cts"];

// the /node preset is not used since it adds .js to relative imports, which breaks commonjs resolution
export default defineConfig(
    baseConfig,
    {
        files,
        plugins: {
            "import-newlines": importNewlines,
            jsdoc,
            "local": { rules: { "no-maybe-thenable-comparison": noMaybeThenableComparison } },
        },
        rules: {
            "import-newlines/enforce": ["error", 4],
            "local/no-maybe-thenable-comparison": "error",
            "jsdoc/check-alignment": "error",
            "jsdoc/check-indentation": "error",
            "jsdoc/no-types": "error",
            "jsdoc/tag-lines": "error",
            "import/extensions": "off",
            // allows a separate @deprecated overload for a deprecated parameter
            "@typescript-eslint/unified-signatures": ["error", { ignoreOverloadsWithDifferentJSDoc: true }],
            // bracket notation is used to access private/protected members of other classes
            "@typescript-eslint/dot-notation": [
                "error",
                {
                    allowPrivateClassPropertyAccess: true,
                    allowProtectedClassPropertyAccess: true,
                },
            ],
            // we still have to populate our own deprecated properties
            "@typescript-eslint/no-deprecated": "off",
            // raw gateway values are compared against enums
            "@typescript-eslint/no-unsafe-enum-comparison": "off",
            // flags casts like `null as Guild` and the user's undici Dispatcher passed to fetch
            "@typescript-eslint/no-unsafe-class-instance-assignment": "off",
            // flags type parameters that only exist to narrow the return type, e.g. Channel.from<TextChannel>()
            "@typescript-eslint/no-unnecessary-type-parameters": "off",
            // files are named after their class, e.g. DiscordHTTPError.ts
            "unicorn/filename-case": "off",
            // constructors that only call super() are used to narrow parameter types
            "@typescript-eslint/no-useless-constructor": "off",
            "@typescript-eslint/no-invalid-void-type": [
                "error",
                {
                    allowAsThisParameter: true,
                    allowInGenericTypeArguments: true,
                },
            ],
            "@typescript-eslint/no-dynamic-delete": "off",
            // default branches handle values Discord sends that the types don't know about yet
            "@typescript-eslint/no-unsafe-never": "off",
        },
    },
    {
        // every rest method links to the docs for its endpoint, validated by `pnpm test:doc-links`
        files: ["lib/routes/*.ts", "lib/rest/OAuthHelper.ts"],
        rules: {
            "jsdoc/no-restricted-syntax": [
                "error",
                {
                    contexts: [
                        {
                            comment: "JsdocBlock:not(:has(JsdocTag[tag=\"see\"])):not(:has(JsdocTag[tag=\"deprecated\"]))",
                            context: "MethodDefinition[kind=\"method\"], TSDeclareMethod",
                            message: "REST methods must link to their documentation with @see.",
                        },
                        {
                            comment: "JsdocBlock:has(JsdocTag[tag=\"see\"]:not([name=/^\\[[^\\]]+\\]\\((?:https:\\/\\/discord\\.com\\/developers\\/docs\\/|https:\\/\\/docs\\.discord\\.food\\/)[^)\\s#]+#[^)\\s]+\\)$/]))",
                            context: "MethodDefinition[kind=\"method\"], TSDeclareMethod",
                            message: "@see must be a markdown link to discord.com/developers/docs or docs.discord.food with an anchor, e.g. [Get Channel](https://discord.com/developers/docs/resources/channel#get-channel).",
                        },
                    ],
                },
            ],
        },
    },
    {
        // flags above bit 31 need 2 ** n, which is not considered a literal
        files: ["lib/Constants.ts"],
        rules: {
            "@typescript-eslint/prefer-literal-enum-member": "off",
        },
    },
);
