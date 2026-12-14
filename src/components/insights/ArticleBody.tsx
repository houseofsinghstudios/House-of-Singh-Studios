// An article's text, rendered on the server from its Portable Text. Each standalone "RGD" is linked
// (linkRgdInBlocks); images arrive with their URL already built (src, from the article page). An
// optional mid element (the cost articles' quote strip) goes just before the second h2, and nowhere
// when the text has fewer than two.
import type { ReactNode } from "react";
import Image from "next/image";
import { PortableText, type PortableTextComponents, type PortableTextMarkComponentProps, type PortableTextTypeComponentProps } from "@portabletext/react";
import RgdLink from "@/components/RgdLink";
import { linkRgdInBlocks } from "@/lib/rgd";
import { splitBeforeSecondH2 } from "@/lib/article-split";

export type ArticleBlock = { _type: string; style?: string; children?: Array<{ text?: string }> };

// A link mark and an inline image as the article page passes them (the image URL already built).
type LinkMark = { _type: "link"; href?: string };
type InlineImage = { _type: "image"; asset?: unknown; src?: string; position?: string; alt?: string; caption?: string };

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="art-p">{children}</p>
    ),
    h2: ({ children }) => (
      <h2 className="art-h2">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="art-h3">{children}</h3>
    ),
    h4: ({ children }) => (
      <h4 className="art-h4">{children}</h4>
    ),
    blockquote: ({ children }) => (
      <blockquote className="art-bq">{children}</blockquote>
    ),
  },
  marks: {
    strong: ({ children }) => (
      <strong style={{ fontWeight: 500 }}>{children}</strong>
    ),
    em: ({ children }) => (
      <em style={{ fontStyle: "italic" }}>{children}</em>
    ),
    code: ({ children }) => <code className="art-code">{children}</code>,
    // A standalone "RGD" in the text, never one already inside a link (see linkRgdInBlocks).
    rgdLink: () => <RgdLink />,
    link: ({ children, value }: PortableTextMarkComponentProps<LinkMark>) => {
      const href = value?.href || "";
      const isExternal = href.startsWith("http");
      return (
        <a
          href={href}
          className="art-link"
          {...(isExternal
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {children}
        </a>
      );
    },
  },
  list: {
    bullet: ({ children }) => <ul className="art-ul">{children}</ul>,
    number: ({ children }) => <ol className="art-ol">{children}</ol>,
  },
  listItem: {
    bullet: ({ children }) => <li className="art-li">{children}</li>,
    number: ({ children }) => <li className="art-li">{children}</li>,
  },
  types: {
    image: ({ value }: PortableTextTypeComponentProps<InlineImage>) => {
      if (!value?.asset || !value.src) return null;
      return (
        <figure className="art-figure reveal-clip">
          <div className="art-figure-inner">
            <Image
              src={value.src}
              // The Studio alt text, else the caption, else empty: the old generic fallback told a
              // screen reader nothing (audit finding 23).
              alt={value.alt?.trim() || value.caption?.trim() || ""}
              fill
              // The real column: the page less its 24px margins on phones, at most 740px wide.
              sizes="(max-width: 787px) calc(100vw - 48px), 740px"
              style={{ objectFit: "cover", objectPosition: value.position }}
            />
          </div>
          {value.alt && (
            <figcaption className="art-caption">{value.alt}</figcaption>
          )}
        </figure>
      );
    },
  },
};

export default function ArticleBody({ body, mid }: { body: ArticleBlock[]; mid?: ReactNode }) {
  const split = mid ? splitBeforeSecondH2(body) : null;
  if (!split) return <PortableText value={linkRgdInBlocks(body)} components={components} />;
  return (
    <>
      <PortableText value={linkRgdInBlocks(split.before)} components={components} />
      {mid}
      <PortableText value={linkRgdInBlocks(split.after)} components={components} />
    </>
  );
}
