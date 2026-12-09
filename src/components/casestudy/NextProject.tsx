"use client";

import IntentLink from "@/components/IntentLink";

interface NextProjectProps {
  slug: string;
  name: string;
  // "(Next project) From Studio Associates" when the next project is an associate piece.
  label?: string;
}

export default function NextProject({ slug, name, label = "(Next project)" }: NextProjectProps) {
  return (
    <IntentLink
      href={`/work/${slug}`}
      className="cs-next-row row-bleed"
      data-cursor="expand"
    >
      <span className="cs-next-label editorial-label">{label}</span>
      <span className="cs-next-name">
        {name} <span className="cs-next-arrow">→</span>
      </span>
    </IntentLink>
  );
}
