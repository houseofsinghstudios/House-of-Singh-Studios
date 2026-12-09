// "Related work" at the end of an article, before the newsletter: up to two case studies in the
// service page's project card style, then the article's services as links in the meta label style,
// then the industry pages that list the article (Related industries, the same style; owner approved
// per page in src/data/industries.ts, linkedFrom), inside the article column. Hidden when there is none.
import IntentLink from "@/components/IntentLink";
import ProjectCardRow from "@/components/work/ProjectCardRow";
import type { ServiceProject } from "@/lib/sanity/projects";
import type { ServiceLink } from "@/components/casestudy/CaseStudyTemplate";
import "./article.css";

export default function RelatedWork({ projects, services, industries = [] }: { projects: ServiceProject[]; services: ServiceLink[]; industries?: ServiceLink[] }) {
  if (projects.length === 0 && services.length === 0 && industries.length === 0) return null;
  return (
    <section className="art-related-work" aria-labelledby="related-work-label" style={{ padding: "0 var(--page-px)" }}>
      <div className="art-body">
        <p id="related-work-label" className="editorial-label css-reveal" style={{ margin: "0 0 24px" }}>
          (Related work)
        </p>
        {projects.length > 0 && <ProjectCardRow projects={projects} />}
        {services.length > 0 && (
          <div className="art-related-services css-reveal">
            <span className="cs-meta-label">Related services</span>
            <span className="dtags">
              {services.map((s) => (
                <IntentLink key={s.href} href={s.href} className="dtag cs-service-link" data-cursor="link">
                  {s.label}
                </IntentLink>
              ))}
            </span>
          </div>
        )}
        {industries.length > 0 && (
          <div className="art-related-services art-related-industries css-reveal">
            <span className="cs-meta-label">Related industries</span>
            <span className="dtags">
              {industries.map((s) => (
                <IntentLink key={s.href} href={s.href} className="dtag cs-service-link" data-cursor="link">
                  {s.label}
                </IntentLink>
              ))}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
