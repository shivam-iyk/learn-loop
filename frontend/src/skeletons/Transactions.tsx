import { Skeleton } from "@heroui/react";

function Transactions() {
  return (
    <div className="flex flex-col gap-4 bg-background/50 rounded-lg p-4">
      <Skeleton className="h-5 w-24" />
      <div className="flex flex-col gap-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div className="flex items-center justify-between" key={index}>
            <div className="flex items-center gap-2">
              <Skeleton className="size-10 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="flex flex-col items-end gap-1">
              <Skeleton className="w-12 h-6" />
              <Skeleton className="w-16 h-3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Transactions;
