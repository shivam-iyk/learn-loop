import { useState, type ComponentProps } from "react";
import type { Question } from "../types/quiz";
import { DragDropProvider } from "@dnd-kit/react";
import { move } from "@dnd-kit/helpers";
import DraggableOptionRow from "./DraggableOptionRow";

const shuffle = <T,>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);

function MatchOptions({
  options,
  value,
  onChange,
}: {
  options: Question["options"];
  value?: number[];
  onChange: (v: number[]) => void;
}) {
  const sorted = [...options].sort(
    (a, b) => (a.match_option ?? 0) - (b.match_option ?? 0),
  );
  const lefts = sorted.filter((o) => (o.match_option ?? 0) % 2 === 1);
  const rights = sorted.filter((o) => (o.match_option ?? 0) % 2 === 0);

  const [initial] = useState(() => shuffle(rights.map((o) => o.id)));
  const order =
    Array.isArray(value) && value.length === lefts.length * 2
      ? value.filter((_, i) => i % 2 === 1)
      : initial;

  const handleDragEnd: ComponentProps<typeof DragDropProvider>["onDragEnd"] = (
    event,
  ) => {
    if (event.canceled) return;
    const next = move(order, event);
    onChange(lefts.flatMap((l, i) => [l.id, next[i]]));
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="flex flex-col gap-2">
        {lefts.map((left) => (
          <div
            key={left.id}
            className="w-full text-left bg-background px-3 py-1.5 rounded-xl"
          >
            {left.option}
          </div>
        ))}
      </div>
      <DragDropProvider onDragEnd={handleDragEnd}>
        <div className="flex flex-col gap-2">
          {order.map((id, index) => (
            <DraggableOptionRow
              key={id}
              id={id}
              index={index}
              label={options.find((o) => o.id === id)?.option ?? ""}
            />
          ))}
        </div>
      </DragDropProvider>
    </div>
  );
}
export default MatchOptions;
