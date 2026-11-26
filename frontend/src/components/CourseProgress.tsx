import { useQuery } from "@tanstack/react-query";
import { getProgressSummary } from "../services/progress";
import CourseProgressSkeleton from "../skeletons/CourseProgress";
import { useEffect } from "react";
import useAppStore from "../store";

function CourseProgress({ courseId }: { courseId: string | number }) {
  const { setProgressSummary } = useAppStore();

  const { data, isLoading } = useQuery({
    queryKey: ["progress-summary", courseId],
    queryFn: () => getProgressSummary(courseId),
    enabled: !!courseId,
  });

  const progress = {
    completed: data?.completed || 0,
    total: data?.total || 0,
    percentage:
      data?.total > 0
        ? Math.min((data?.completed / data?.total) * 100, 100)
        : 0,
  };

  useEffect(() => {
    if (!data) return;
    setProgressSummary({
      course: Number(courseId),
      completed: data?.completed || 0,
      total: data?.total || 0,
    });
  }, [data]);

  if (isLoading) {
    return <CourseProgressSkeleton />;
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-muted text-sm">
        {progress.completed === 0 ? "Start Learning" : "Your Progress"}
      </p>
      <div className="bg-background-secondary rounded-xl overflow-hidden relative">
        <div
          className="h-2 bg-accent"
          style={{
            width: `${progress.percentage}%`,
          }}
        />
      </div>
      <p className="text-xs text-muted">
        {progress.completed} of {progress.total} lessons completed
      </p>
    </div>
  );
}

export default CourseProgress;
