import { Button, Skeleton } from "@heroui/react";
import { ChevronLeft, ChevronRight, Sliders } from "lucide-react";
import { Suspense, useEffect, useMemo } from "react";
import ReportModal from "./ReportModal";
import useAppStore from "../store";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getCourse } from "../services/courses";
import MarkComplete from "./MarkComplete";

function LessonControls({
  title = "Quick Controls",
  courseId,
  lessonId,
}: {
  title?: string;
  courseId: string;
  lessonId: string | number;
}) {
  const { lesson, lessons, setCourse } = useAppStore();

  const { data, isLoading } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => getCourse(courseId),
    enabled: !!courseId,
  });

  const { prev, next } = useMemo(() => {
    let next: number | null = null;
    let prev: number | null = null;
    lessons.find((item) => {
      if (item.sequence === lesson.sequence - 1) {
        prev = item.id;
      }
      if (item.sequence === lesson.sequence + 1) {
        next = item.id;
      }
    });
    return { prev, next };
  }, [lessons, lesson]);

  useEffect(() => {
    if (isLoading) return;
    setCourse(data);
  }, [data, isLoading]);

  return (
    <div className="bg-background/20 border border-default rounded-xl p-4">
      <div className="flex items-center gap-2 font-huninn font-semibold tracking-tight uppercase text-foreground">
        <Sliders size={16} className="text-accent" />
        {title}
      </div>
      <div className="flex flex-col justify-between gap-2 mt-4">
        <div className="flex flex-wrap items-center gap-2">
          <MarkComplete
            lessonId={lessonId}
            className={lesson.type === "quiz" ? "hidden" : ""}
          />
          <Suspense fallback={<Skeleton className="h-9 w-24" />}>
            <ReportModal
              heading="Report Issue"
              issues={[
                "Video not playing",
                "Audio problem",
                "Incorrect content",
                "Missing content",
                "Broken link/resource",
                "Quiz/assessment issue",
                "Typo or grammatical error",
                "Other",
              ]}
              buttonTextClassName="max-lg:hidden"
            />
          </Suspense>
        </div>
        <div className="flex items-center justify-between gap-2">
          {lesson.sequence !== 1 ? (
            <Link
              to={`/course/${courseId}/lesson/${prev}`}
              className="button button--outline"
            >
              <ChevronLeft />
              <span className="max-md:hidden">Previous</span>
            </Link>
          ) : (
            <Button variant="outline" isDisabled>
              <ChevronLeft /> <span className="max-md:hidden">Previous</span>
            </Button>
          )}
          {lessons.at(-1)?.sequence !== lesson.sequence ? (
            <Link
              to={`/course/${courseId}/lesson/${next}`}
              className="button button--outline"
            >
              <span className="max-md:hidden">Next</span>
              <ChevronRight />
            </Link>
          ) : (
            <Button variant="outline" isDisabled>
              <ChevronRight /> <span className="max-md:hidden">Next</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default LessonControls;
