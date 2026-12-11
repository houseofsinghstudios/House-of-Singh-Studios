// Run by tests/parallel-page.test.ts in its own process, without the react-server condition, so client
// components such as IntentLink can be imported (never mounted). Stubs CSS imports, then walks the
// element tree of WorkCardGrid and CaseTypeLabel and prints what it finds as JSON: every h3, every
// IntentLink's href, every next/image and every view transition name.
import { registerHooks } from "node:module";
import { isValidElement, type ReactNode } from "react";

registerHooks({
  load(url, context, next) {
    if (url.endsWith(".css")) return { format: "commonjs", source: "", shortCircuit: true };
    return next(url, context);
  },
});

type Found = { h3: string[]; links: string[]; images: number; vtn: string[] };

async function main() {
  const { WorkCardGrid } = await import("@/components/work/WorkCards");
  const { default: CaseTypeLabel } = await import("@/components/casestudy/CaseTypeLabel");
  const { default: IntentLink } = await import("@/components/IntentLink");
  const { default: Image } = await import("next/image");

  const text = (node: ReactNode): string =>
    Array.isArray(node) ? node.map(text).join("") : isValidElement<{ children?: ReactNode }>(node) ? text(node.props.children) : node == null || typeof node === "boolean" ? "" : String(node);

  function walk(node: ReactNode, found: Found) {
    if (Array.isArray(node)) return node.forEach((n) => walk(n, found));
    if (!isValidElement<Record<string, unknown> & { children?: ReactNode; style?: { viewTransitionName?: string } }>(node)) return;
    const { type, props } = node;
    if (props.style?.viewTransitionName) found.vtn.push(props.style.viewTransitionName);
    if (type === Image) return void (found.images += 1);
    if (type === IntentLink) found.links.push(String(props.href));
    else if (typeof type === "function") return walk((type as (p: unknown) => ReactNode)(props), found);
    if (type === "h3") found.h3.push(text(props.children));
    walk(props.children, found);
  }

  const run = (node: ReactNode) => {
    const found: Found = { h3: [], links: [], images: 0, vtn: [] };
    walk(node, found);
    return found;
  };
  const project = {
    slug: "marell-studio",
    name: "Marell Studio",
    image: "https://cdn.sanity.io/images/x/y/a-100x100.jpg",
    workType: "Brand Identity",
    shortDescription: "A test card.",
    disciplines: [],
    projectType: "parallel" as const,
  };
  console.log(
    JSON.stringify({
      cards: run(WorkCardGrid({ projects: [project] })),
      parallel: run(CaseTypeLabel({ type: "parallel" })),
      commons: run(CaseTypeLabel({ type: "commons" })),
      client: run(CaseTypeLabel({ type: "client" })),
      exploration: run(CaseTypeLabel({ type: "exploration" })),
      associate: run(CaseTypeLabel({ type: "associate" })),
    }),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
