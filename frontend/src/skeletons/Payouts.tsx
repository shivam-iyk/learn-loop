import { Skeleton } from "@heroui/react";

function Payouts() {
  return (
    <div className="p-4 bg-background/60 md:col-span-2 rounded-lg h-fit">
      <Skeleton className="h-5 w-18" />
      <div className="flex flex-col gap-3 mt-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div className="flex items-center justify-between gap-4" key={index}>
            <div className="flex items-center gap-1">
              <Skeleton className="size-5 rounded-xl" />
              <div>
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <Skeleton className="h-5 w-10" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default Payouts;
