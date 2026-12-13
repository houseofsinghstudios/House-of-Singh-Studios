// Run by tests/cost-quote.test.ts in its own process, without the react-server condition, so client
// components such as Button can be imported (never mounted). Stubs CSS imports, then walks the element
// trees of CostQuoteCta, articleCtas and ArticleBody and prints what it finds as JSON.
import { registerHooks } from "node:module";
import { Fragment, createElement, isValidElement, type ReactElement, type ReactNode } from "react";

registerHooks({
  load(url, context, next) {
    if (url.endsWith(".css")) return { format: "commonjs", source: "", shortCircuit: true };
    return next(url, context);
  },
});

type Found = { headings: string[]; text: string[]; buttons: { href: string; label: string }[]; links: { href: string; label: string; target?: string }[] };
type Props = Record<string, unknown> & { children?: ReactNode };

async function main() {
  const { default: CostQuoteCta } = await import("@/components/insights/CostQuoteCta");
  const { default: articleCtas } = await import("@/components/insights/article-ctas");
  const { default: BrandPulseArticleCta } = await import("@/components/brand-pulse/BrandPulseArticleCta");
  const { default: ArticleBody } = await import("@/components/insights/ArticleBody");
  const { default: Button } = await import("@/components/ui/Button");

  const text = (node: ReactNode): string =>
    Array.isArray(node) ? node.map(text).join("") : isValidElement<Props>(node) ? text(node.props.children) : node == null || typeof node === "boolean" ? "" : String(node);

  function walk(node: ReactNode, found: Found) {
    if (Array.isArray(node)) return node.forEach((n) => walk(n, found));
    if (!isValidElement<Props>(node)) return;
    const { type, props } = node;
    if (type === Button) return void found.buttons.push({ href: String(props.href), label: text(props.children) });
    if (typeof type === "function") return walk((type as (p: unknown) => ReactNode)(props), found);
    if (type === "a") found.links.push({ href: String(props.href), label: text(props.children), target: props.target as string | undefined });
    if (type === "h2") found.headings.push(text(props.children));
    if (type === "p") found.text.push(text(props.children));
    walk(props.children, found);
  }
  const run = (node: ReactNode) => {
    const found: Found = { headings: [], text: [], buttons: [], links: [] };
    walk(node, found);
    return found;
  };
  const kind = (node: ReactNode) => {
    if (!isValidElement<Props>(node)) return null;
    if (node.type === CostQuoteCta) return `CostQuoteCta:${node.props.variant}:${(node.props.services as string[]).join(",")}`;
    if (node.type === BrandPulseArticleCta) return "BrandPulseArticleCta";
    return "other";
  };

  // ArticleBody's top level: each PortableText part as the styles of its blocks, the mid element as "MID".
  const h = (k: string) => ({ _type: "block", _key: k, style: "h2", children: [{ _type: "span", text: k }] });
  const p = (k: string) => ({ _type: "block", _key: k, style: "normal", children: [{ _type: "span", text: k }] });
  const mid = createElement("aside", { id: "mid" });
  const parts = (body: ReturnType<typeof h>[]) => {
    const out = ArticleBody({ body, mid }) as ReactElement<Props>;
    const kids = out.type === Fragment ? ([] as ReactNode[]).concat(out.props.children) : [out];
    return kids.map((k) => (k === mid ? "MID" : ((isValidElement<Props>(k) ? (k.props.value as { _key: string }[]) : []).map((b) => b._key).join(" "))));
  };

  const mapped = articleCtas("branding-agency-pricing-toronto");
  const rebrand = articleCtas("full-cost-of-rebranding-in-canada");
  const other = articleCtas("brand-colour-meanings");
  console.log(
    JSON.stringify({
      mid: run(CostQuoteCta({ variant: "mid", services: ["identity", "strategy"] })),
      end: run(CostQuoteCta({ variant: "end", services: ["website"] })),
      ctas: {
        mapped: { end: kind(mapped.end), mid: kind(mapped.mid) },
        rebrand: { end: kind(rebrand.end), mid: kind(rebrand.mid) },
        other: { end: kind(other.end), mid: kind(other.mid) },
        prototype: { end: kind(articleCtas("constructor").end) },
      },
      body: {
        three: parts([p("a"), h("h1"), p("b"), h("h2"), p("c"), h("h3")]),
        one: parts([p("a"), h("h1"), p("b")]),
        none: parts([p("a")]),
      },
    }),
  );
}

main();
