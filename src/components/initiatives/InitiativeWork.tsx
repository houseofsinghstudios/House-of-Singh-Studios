// The work on a program page: the /work cards, one per project at every width (WorkCardGrid; the
// phone and tablet layout below 1024px is CSS only). Without projects: the quiet empty line if one is
// given, otherwise nothing.
import type { Project } from "@/data/projects";
import { WorkCardGrid } from "@/components/work/WorkCards";
import "@/components/work/work-cards.css";

export default function InitiativeWork({ projects, empty }: { projects: Project[]; empty?: string }) {
  if (projects.length === 0) return empty ? <p className="init-empty css-reveal">{empty}</p> : null;
  return <WorkCardGrid projects={projects} className="init-work" />;
}
