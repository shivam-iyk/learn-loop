import { Link, useParams } from "react-router-dom";
import useAppStore from "../store";
import { Skeleton } from "@heroui/react";
import RateCourse from "../components/RateCourse";
import { lazy, Suspense, useEffect } from "react";
import CourseContentSkeleton from "../skeletons/CourseContent";
import { useQuery } from "@tanstack/react-query";
import { getLessons } from "../services/lesson";
import type { Lesson as LessonI } from "../types/lesson";
import QuillText from "../components/QuillText";
import LessonControls from "../components/LessonControls";
import CustomEmptyState from "../components/CustomEmptyState";
import { ShieldAlert } from "lucide-react";

const Reviews = lazy(() => import("../components/Reviews"));
const CourseContent = lazy(() => import("../components/CourseContent"));

function Lesson() {
  const { lessonId, courseId } = useParams<{
    lessonId?: string;
    courseId?: string;
  }>();

  const { lesson, setLesson, setLessons } = useAppStore();

  const { data, isLoading } = useQuery({
    queryKey: [courseId, "lesson"],
    queryFn: () => getLessons(courseId),
    enabled: !!courseId,
  });

  useEffect(() => {
    if (isLoading) return;
    setLessons(data);
    setLesson(
      data.find((item: LessonI) => item?.id === parseInt(lessonId || "0")),
    );
  }, [data, isLoading, lessonId]);

  if (!lesson) {
    return (
      <CustomEmptyState
        icon={ShieldAlert}
        title="Lesson not found"
        description="Something went wrong"
        actions={
          <Link to={`/course/${courseId}`} className="button button--primary">
            Go to Course
          </Link>
        }
        containerClassName="bg-background/50 rounded-xl mx-auto p-10 m-10"
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 py-6">
      {lesson.video && (
        <div className="flex-1 max-h-[80vh] aspect-video overflow-hidden w-full bg-background rounded-2xl relative col-span-3">
          <iframe
            width="100%"
            height="100%"
            src={`https://youtube.com/embed/${lesson.video.split("/").pop()}?fs=1&autoplay=1&enablejsapi=1&loop=1&playsInline=1`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share;"
            allowFullScreen
          />
        </div>
      )}
      <div className="grid md:grid-cols-3 grid-cols-1 gap-4">
        <div
          className={`flex flex-col gap-4 ${lesson.type === "video" ? "order-1" : "order-2"}`}
        >
          {!lesson.video && (
            <LessonControls
              title="Lesson Controls"
              courseId={courseId || "0"}
            />
          )}
          <Suspense fallback={<CourseContentSkeleton />}>
            <CourseContent />
          </Suspense>
          <RateCourse />
          {lesson.type === "video" && (
            <Suspense
              fallback={
                <Skeleton className="border border-default rounded-lg p-4 sm:h-80 h-60" />
              }
            >
              <Reviews courseId={courseId || "0"} />
            </Suspense>
          )}
        </div>
        <div className={`flex flex-col gap-4 md:col-span-2`}>
          {lesson.video && <LessonControls courseId={courseId || "0"} />}
          <div className="bg-background/50 rounded-lg p-4">
            <h4
              className={`sm:text-3xl text-2xl font-outfit tracking-tight font-semibold ${lesson.type !== "quiz" ? "text-accent" : ""}`}
            >
              {lesson.name}
            </h4>
            {lesson.type === "quiz" ? (
              <Link
                to={`/course/${courseId}/lesson/${lessonId}/quiz`}
                className="button button--primary mt-4"
              >
                Start Quiz
              </Link>
            ) : (
              <QuillText
                text={lesson.notes || "No notes available for this lesson"}
                className="text-muted font-quicksand mt-4"
              />
            )}
          </div>
          {lesson.type !== "video" && (
            <Suspense
              fallback={
                <Skeleton className="border border-default rounded-lg p-4 sm:h-80 h-60" />
              }
            >
              <Reviews courseId={courseId || "0"} />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}

export default Lesson;
