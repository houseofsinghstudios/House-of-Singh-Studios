// (01) Selected work: a manual scroll row of up to six projects (owner approved on the canvas, 16 Dec
// 2026; it replaced the short Living Index). The projects with "Show on Homepage" on, by Homepage
// order (homeSelection). Server rendered: the page source carries the section's h2 (the label itself),
// "All work" and the six card links. The row never moves on its own: only the visitor scrolls it.
// Nothing in it is priority or preloaded, so the hero image stays the page's largest paint.
import HomeWorkRow from "./HomeWorkRow";
import type { HomeCardItem } from "./HomeWorkCard";
import { toWorkItem } from "@/components/work/index/work-items";
import { homeAllWorkText, homeCardLabel, homeSelection, type IndexProject } from "@/lib/work-index";

// The section is named by its h2, "(01) Selected work" (aria-labelledby).
const HEADING_ID = "selected-work-heading";

// A card as the browser gets it: the Grid's item (images) with the small label on the right of the
// name, the home one line (homeCardLine: never the business type again, the label names it), and no
// blurred placeholders (they would only add weight to the first download).
function cardItem(project: IndexProject, index: number): HomeCardItem {
  const item = toWorkItem(project, index);
  return { ...item, label: homeCardLabel(project), gridLine: project.homeLine, images: item.images.map((image) => ({ ...image, lqip: undefined })) };
}

export default function SelectedWorkSection({ projects }: { projects: IndexProject[] }) {
  const cards = homeSelection(projects).map(cardItem);
  if (cards.length === 0) return null;
  return (
    <section className="sw-section css-reveal" aria-labelledby={HEADING_ID}>
      <HomeWorkRow
        cards={cards}
        allWork={homeAllWorkText(projects.length)}
        heading={
          <h2 id={HEADING_ID} className="editorial-label sw-heading">
            (01) Selected work
          </h2>
        }
      />
    </section>
  );
}
