import { Skeleton } from "@heroui/react";

function CourseProgress() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="h-2 w-full rounded-full" />
      <Skeleton className="w-40 h-3" />
    </div>
  );
}

export default CourseProgress;
