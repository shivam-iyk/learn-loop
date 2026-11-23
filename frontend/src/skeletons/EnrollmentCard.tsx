import { Skeleton } from "@heroui/react";

function EnrollmentCard() {
  return (
    <div className="flex items-center justify-between gap-4 p-2 border border-default rounded-lg">
      <div className="flex gap-4">
        <Skeleton className="rounded-full size-10" />
      </div>
      <div className="flex-1 space-y-2">
        <Skeleton className="w-1/2 h-4" />
        <Skeleton className="w-2/3 h-2" />
      </div>
      <Skeleton className="w-1/4 h-3" />
    </div>
  );
}

export default EnrollmentCard;
