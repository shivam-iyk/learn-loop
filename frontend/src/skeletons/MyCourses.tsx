import { Skeleton } from "@heroui/react";

function MyCourses() {
  return (
    <>
      <div className="flex items-center gap-2">
        <Skeleton className="rounded-full w-20 h-6" />
        <Skeleton className="rounded-full w-20 h-6" />
        <Skeleton className="rounded-full w-20 h-6" />
        <Skeleton className="rounded-full w-20 h-6" />
      </div>
      <div className="grid md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <div className="border border-background rounded-lg" key={index}>
            <div className="bg-background w-full h-50" />
            <div className="flex flex-col gap-2 p-3">
              <Skeleton className="w-32 h-6 rounded-xl" />
              <Skeleton className="w-40 h-4 rounded-xl" />
              <Skeleton className="w-20 h-3 rounded-xl" />
              <div className="flex items-center justify-center gap-4">
                <div className="flex items-center gap-2 flex-1">
                  <Skeleton className="rounded-full w-12 h-6" />
                  <Skeleton className="rounded-full w-16 h-6" />
                  <Skeleton className="rounded-full w-20 h-6" />
                </div>
                <Skeleton className="rounded-full w-10 h-6" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default MyCourses;
