import { cn } from "@heroui/styles";
import useAppStore from "../store";

function CourseDescription({ className = "" }: { className?: string }) {
  const { course } = useAppStore();

  return (
    <div className={cn("p-4 bg-background/50 rounded-lg", className)}>
      <div
        className="quill-text mt-2"
        dangerouslySetInnerHTML={{
          __html: course?.description || "Nothing here yet",
        }}
      />
    </div>
  );
}

export default CourseDescription;
