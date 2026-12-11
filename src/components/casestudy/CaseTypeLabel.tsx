// The case study hero's type label. A Parallel or Commons edition links back to its programme page
// (programmePath), in the label style with the site's underline wipe on hover; every other type stays
// the plain label (client work shows none). No hooks of its own, so it renders on the server.
import IntentLink from "@/components/IntentLink";
import ProjectTypeLabel from "@/components/work/ProjectTypeLabel";
import { programmePath, projectTypeLabel, type ProjectType } from "@/lib/initiatives/types";

export default function CaseTypeLabel({ type }: { type?: ProjectType }) {
  const path = programmePath(type);
  if (!path) return <ProjectTypeLabel type={type} />;
  return (
    <IntentLink href={path} className="ptype cs-type-link">
      {projectTypeLabel(type)}
    </IntentLink>
  );
}
