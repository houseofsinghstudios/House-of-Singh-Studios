// Holds a form's box at the height it had when the form was sent, so the answer that replaces the form
// (the thank you) never moves what sits below it (Dec 2026; Clarity showed CLS 1.3 on /contact and 0.46
// on /careers from the swap). Released when the window's width changes: a rotated phone lays the page
// out anew, and the held height would no longer match. Used by the contact and careers forms.
import { useCallback, useEffect, useRef, useState } from "react";

// [the box's ref, its style (the held min-height, or nothing), hold()].
export function useHeldHeight<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState<number | null>(null);
  // Called as the form is sent, before anything in the box changes.
  const hold = useCallback(() => {
    const el = ref.current;
    if (el) setHeight(Math.ceil(el.getBoundingClientRect().height));
  }, []);
  useEffect(() => {
    if (height === null) return;
    const width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== width) setHeight(null);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [height]);
  const style = height === null ? undefined : { minHeight: height };
  return [ref, style, hold] as const;
}
