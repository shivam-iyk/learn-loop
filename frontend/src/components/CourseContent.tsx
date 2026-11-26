import useAppStore from "../store";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  ListChecks,
  Play,
} from "lucide-react";
import { cn } from "@heroui/styles";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import type { Lesson } from "../types/lesson";
import { getLessons } from "../services/lesson";
import CourseContentSkeleton from "../skeletons/CourseContent";
import CustomEmptyState from "./CustomEmptyState";
import { useParsedQueryError } from "../hooks/error";

function CourseContent({
  courseId,
  className,
}: {
  courseId?: string | number;
  className?: string;
}) {
  const { course, lessons, setLessons, progress, user } = useAppStore();

  const { data, isLoading, isError, error } = useQuery<Lesson[]>({
    queryKey: ["lessons", courseId],
    queryFn: () => getLessons(courseId),
    enabled: !!courseId,
  });

  const parsedError = useParsedQueryError(error);

  useEffect(() => {
    if (!data) return;
    setLessons(data);
  }, [data]);

  if (isError) {
    return (
      <CustomEmptyState
        icon={AlertTriangle}
        title={parsedError?.message || "Something went wrong"}
        description={parsedError?.description || ""}
        containerClassName="bg-background/70 rounded-lg"
      />
    );
  }

  if (isLoading) {
    return <CourseContentSkeleton />;
  }

  return (
    <div className={cn("bg-background/70 rounded-lg p-4 h-fit", className)}>
      <h4 className="text-xl font-semibold tracking-tight font-outfit">
        Course Content
      </h4>
      <div className="flex flex-col gap-2 mt-4">
        {lessons.length === 0 ? (
          <div className="flex flex-col items-center gap-4">
            <span className="text-muted">No Lessons found</span>
            {user.id === course.owner && (
              <Link
                to={`/create-course/${course.id}/lessons`}
                className="button button--primary w-full"
              >
                Add Lessons
              </Link>
            )}
          </div>
        ) : (
          lessons.map((lesson, index) => (
            <Link
              to={`/course/${lesson.course}/lesson/${lesson.id}`}
              className="flex items-center justify-between gap-2 ring-visible border border-background-secondary rounded-lg p-2"
              key={index}
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="p-2 bg-accent/50 dark:bg-accent/80 rounded-2xl text-black">
                  {lesson.type === "video" ? (
                    <Play />
                  ) : lesson.type === "quiz" ? (
                    <ListChecks />
                  ) : (
                    <FileText />
                  )}
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="text-xs text-muted">
                    {lesson.type === "quiz" ? "Quiz" : "Lesson"} {index + 1}
                  </span>
                  <h5 className="text-base truncate">{lesson.name}</h5>
                </div>
              </div>
              {progress.find((item) => item.lesson === lesson.id) &&
                course.owner !== user.id && (
                  <CheckCircle2 className="text-accent mr-2" size={20} />
                )}
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

export default CourseContent;
