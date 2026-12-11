import type { CaseStudyBlock } from "@/data/projectDetails";
import WebsiteFrames from "./WebsiteFrames";
import "./website-block.css";

type Website = Extract<CaseStudyBlock, { type: "website" }>;

// Website design from our own design files: full length page mockups scrolling inside browser frames,
// the desktop frame on 8 columns and the phone frame beside it on 3. Never described as the live site.
// With more pages, the desktop frame shows one page at a time under a row of tabs.
export default function WebsiteBlock({ block }: { block: Website }) {
  return (
    <section className="cs-block cs-web">
      <figure className="cs-web-figure css-reveal">
        <WebsiteFrames desktop={block.desktop} desktopName={block.desktopName} pages={block.pages} phone={block.phone} site={block.site} />
        {block.caption && <figcaption className="cs-block-caption cs-web-caption">{block.caption}</figcaption>}
      </figure>
    </section>
  );
}
