import { Skeleton } from "@heroui/react";

function StartQuiz() {
  return (
    <div className="flex flex-col gap-4 mt-4">
      <div className="space-y-1">
        <Skeleton className="w-full h-4 rounded-lg" />
        <Skeleton className="w-full h-4 rounded-lg" />
        <Skeleton className="w-2/3 h-4 rounded-lg" />
        <Skeleton className="w-full h-4 rounded-lg" />
        <Skeleton className="w-full h-4 rounded-lg" />
        <Skeleton className="w-full h-4 rounded-lg" />
        <Skeleton className="w-full h-4 rounded-lg" />
        <Skeleton className="w-1/3 h-4 rounded-lg" />
        <Skeleton className="w-full h-4 rounded-lg" />
        <Skeleton className="w-1/3 h-4 rounded-lg" />
        <Skeleton className="w-1/3 h-4 rounded-lg" />
      </div>
      <Skeleton className="button rounded-xl w-30" />
    </div>
  );
}

export default StartQuiz;
