"use client";
// A client component: the /work Index, the second view (?view=index): the Living Index rows and the
// image window beside them, which follows the pointer, focus or (at 1080px and below) scroll. The
// sentence, the lists, the order and the status line belong to WorkViews, shared with the Grid.

import { useMemo } from "react";
import WorkRows from "./WorkRows";
import WorkWindow from "./WorkWindow";
import { useIndexWindow } from "./index-shared";
import type { WorkItem } from "./types";
import type { IndustryLink } from "@/data/industries";
import "./work-index.css";

interface Props {
  matches: WorkItem[];
  rest: WorkItem[];
  associates: WorkItem[];
  hasChoice: boolean;
  question: string | null;
  market: IndustryLink[];
  // The current choice's address: a new choice starts the window again on the first row.
  choiceKey: string;
  onProjectClick?: (slug: string) => void;
}

export default function WorkIndex({ matches, rest, associates, hasChoice, question, market, choiceKey, onProjectClick }: Props) {
  // The tier comes last, and the window follows it too.
  const ordered = useMemo(() => [...matches, ...rest, ...associates], [matches, rest, associates]);
  const { win, rowHandlers, listRef, windowRef } = useIndexWindow(ordered, choiceKey);
  return (
    <div className="wi-index">
      <WorkRows matches={matches} rest={rest} hasChoice={hasChoice} question={question} market={market} associates={associates} listRef={listRef} onProjectClick={onProjectClick} {...rowHandlers} />
      <WorkWindow item={win.item} image={win.image} step={win.step} cycling={win.cycling} onCycleEnd={win.next} windowRef={windowRef} />
    </div>
  );
}
