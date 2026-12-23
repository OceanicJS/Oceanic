import ts from "typescript";

import type { Rule } from "eslint";

// estree types come through eslint, which saves a dependency on @types/estree
type ESTreeNode = Parameters<NonNullable<Rule.NodeListener["SwitchStatement"]>>[0]["discriminant"];

interface ParserServices {
    esTreeNodeToTSNodeMap: { get(node: ESTreeNode): ts.Node };
    program: ts.Program;
}

function isThenable(checker: ts.TypeChecker, type: ts.Type): boolean {
    const then = type.getProperty("then");
    return then !== undefined && checker.getTypeOfSymbol(then).getCallSignatures().length !== 0;
}

// a value that may or may not be a promise, e.g. `boolean | PromiseLike<boolean>`
function isMaybeThenable(checker: ts.TypeChecker, type: ts.Type): boolean {
    const parts = type.isUnion() ? type.types : [type];
    let thenable = false, other = false;
    for (const part of parts) {
        if (part.flags & (ts.TypeFlags.Null | ts.TypeFlags.Undefined | ts.TypeFlags.Void)) {
            continue;
        }
        if (isThenable(checker, part)) {
            thenable = true;
        } else {
            other = true;
        }
    }
    return thenable && other;
}

const rule: Rule.RuleModule = {
    meta: {
        type: "problem",
        docs: { description: "Disallow comparing a value that may be a promise without awaiting it" },
        messages: { maybeThenable: "This value may be a promise. Await it before comparing." },
        schema: [],
    },
    create(context) {
        const services = context.sourceCode.parserServices as Partial<ParserServices> | undefined;
        if (!services?.program || !services.esTreeNodeToTSNodeMap) {
            throw new Error("no-maybe-thenable-comparison requires type information");
        }
        const { esTreeNodeToTSNodeMap: nodeMap, program } = services;
        const checker = program.getTypeChecker();

        function check(node: ESTreeNode): void {
            if (isMaybeThenable(checker, checker.getTypeAtLocation(nodeMap.get(node)))) {
                context.report({ node, messageId: "maybeThenable" });
            }
        }

        return {
            BinaryExpression(node): void {
                if (["===", "!==", "==", "!="].includes(node.operator)) {
                    if (node.left.type !== "PrivateIdentifier") {
                        check(node.left);
                    }
                    check(node.right);
                }
            },
            SwitchStatement(node): void {
                check(node.discriminant);
            },
        };
    },
};

export default rule;
