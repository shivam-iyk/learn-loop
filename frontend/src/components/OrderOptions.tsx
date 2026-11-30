import { DragDropProvider } from "@dnd-kit/react";
import { useState } from "react";
import type { Question } from "../types/quiz";
import { move } from "@dnd-kit/helpers";
import DraggableOptionRow from "./DraggableOptionRow";

const shuffle = <T,>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);

function OrderOptions({
  options,
  value,
  onChange,
}: {
  options: Question["options"];
  value?: number[];
  onChange: (v: number[]) => void;
}) {
  const [initial] = useState(() => shuffle(options.map((o) => o.id)));
  const order = value ?? initial;

  return (
    <DragDropProvider
      onDragEnd={(event) => {
        if (event.canceled) return;
        onChange(move(order, event));
      }}
    >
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
  );
}

export default OrderOptions;
