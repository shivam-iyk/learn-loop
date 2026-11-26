import { Skeleton } from "@heroui/react";

function CourseDetails() {
  return (
    <div className="h-80 w-full flex flex-col justify-end gap-4 py-6">
      <div className="absolute top-0 left-0 h-80 w-full bg-background/80" />
      <div className="space-y-2">
        <Skeleton className="w-20 h-5" />
        <Skeleton className="w-40 h-8" />
        <Skeleton className="w-32 h-4" />
      </div>
      <Skeleton className="w-80 h-5" />
    </div>
  );
}

export default CourseDetails;
