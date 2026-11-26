import { Skeleton } from "@heroui/react";

function CourseStatus() {
  return (
    <div className="py-2 pr-2 flex flex-col justify-end h-full">
      <div className="flex flex-col gap-2 bg-background p-4 rounded-lg w-80">
        <Skeleton className="w-28 h-5" />
        <Skeleton className="w-20 h-8" />
        <div className="flex flex-col gap-2 mt-2">
          <div className="flex items-center gap-2">
            <Skeleton className="size-5 rounded-xl" />
            <Skeleton className="w-20 h-3" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="size-5 rounded-xl" />
            <Skeleton className="w-18 h-3" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="size-5 rounded-xl" />
            <Skeleton className="w-32 h-3" />
          </div>
        </div>
        <Skeleton className="w-full h-9 rounded-2xl" />
      </div>
    </div>
  );
}

export default CourseStatus;
