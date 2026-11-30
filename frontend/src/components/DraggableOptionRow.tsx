import { useSortable } from "@dnd-kit/react/sortable";
import { Button } from "@heroui/react";
import { GripVertical } from "lucide-react";

function DraggableOptionRow({
  id,
  index,
  label,
}: {
  id: number;
  index: number;
  label: string;
}) {
  const { ref, handleRef, isDragging } = useSortable({ id, index });

  return (
    <div
      className={`flex items-center gap-2 ${isDragging ? "opacity-60" : ""}`}
      ref={ref}
    >
      <div className="w-full text-left bg-background px-3 py-1.5 rounded-xl">
        {label}
      </div>
      <Button
        variant="tertiary"
        className="cursor-grab"
        ref={handleRef}
        isIconOnly
      >
        <GripVertical size={16} />
      </Button>
    </div>
  );
}

export default DraggableOptionRow;
