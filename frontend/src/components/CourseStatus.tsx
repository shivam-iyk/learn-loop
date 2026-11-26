import useAppStore from "../store";
import { CheckCircle, CreditCard, DollarSign, Shield } from "lucide-react";
import { Button, cn } from "@heroui/react";
import { useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getEnrolledCourses } from "../services/courses";
import type { Course } from "../types/course";
import CourseStatusSkeleton from "../skeletons/CourseStatus";
import { useParsedQueryError } from "../hooks/error";
import CourseProgress from "./CourseProgress";

function CourseStatus({
  courseId,
  className,
}: {
  courseId?: string;
  className?: string;
}) {
  const navigate = useNavigate();
  const {
    course,
    enrolledCourses,
    user,
    progressSummary,
    lessons,
    setEnrolledCourses,
  } = useAppStore();

  const { data, isLoading, isError, error } = useQuery<Course[]>({
    queryKey: ["enrolled-courses"],
    queryFn: getEnrolledCourses,
  });

  const parsedError = useParsedQueryError(error);

  const benefits = [
    {
      icon: CheckCircle,
      text: "Lifetime Access",
    },
    course?.price === 0
      ? {
          icon: Shield,
          text: "Secured Payments",
        }
      : {
          icon: DollarSign,
          text: "Free Course",
        },
    {
      icon: CreditCard,
      text: "One Time Payment",
    },
  ];

  const isEnrolled = useMemo(() => {
    const id = parseInt(courseId || "");
    if (!id) return false;
    return enrolledCourses.some((item) => item.id === id);
  }, [courseId, enrolledCourses]);

  const nextLesson = useMemo(() => {
    const sortedLessons = [...lessons].sort((a, b) => a.sequence - b.sequence);
    const nextSequence = (progressSummary?.completed || 0) + 1;

    const lesson = sortedLessons.find(
      (item) => item.sequence === Number(nextSequence),
    );

    return {
      id: lesson?.id || null,
      firstId: sortedLessons[0]?.id,
      isFirst: lesson?.sequence === sortedLessons[0]?.sequence,
      isLast: lesson?.sequence === sortedLessons.at(-1)?.sequence,
    };
  }, [lessons, progressSummary?.completed]);

  useEffect(() => {
    if (!data) return;
    setEnrolledCourses(data);
  }, [data]);

  if (isLoading) {
    return <CourseStatusSkeleton />;
  }

  if (isError) {
    <div className="py-2 pr-2 flex flex-col justify-end h-full">
      <div className="flex flex-col gap-2 bg-background p-4 rounded-lg w-80">
        <h5 className="text-xl text-danger tracking-tight font-semibold font-outfit">
          {parsedError?.message || "Something went wrong"}
        </h5>
        <p className="text-danger-soft">{parsedError?.description}</p>
      </div>
    </div>;
  }

  if (course.owner === user.id) {
    return (
      <div
        className={cn("py-2 pr-2 flex flex-col justify-end h-full", className)}
      >
        <div className="flex flex-col gap-2 bg-background p-4 rounded-lg w-80">
          <h5 className="text-xl tracking-tight font-semibold font-outfit">
            Manage Course
          </h5>
          <ul className="flex flex-col gap-2 text-sm text-muted">
            <li className="flex items-center gap-2">
              <CheckCircle className="text-accent" size={16} /> Course Published
            </li>
          </ul>
          <Button
            className="w-full"
            onClick={() => navigate(`/create-course/${course.id}`)}
          >
            Edit Course
          </Button>
        </div>
      </div>
    );
  }

  const gradientLinkClasses =
    "button w-full bg-linear-to-b from-accent/50 to-accent bg-transparent mt-3 text-white";

  return (
    <div
      className={cn("py-2 pr-2 flex flex-col justify-end h-full", className)}
    >
      <div className="flex flex-col gap-2 bg-background p-4 rounded-lg w-80">
        <h5 className="text-xl tracking-tight font-semibold font-outfit">
          {isEnrolled ? "Enrolled" : "Enroll into course"}
        </h5>
        {isEnrolled ? (
          <CourseProgress courseId={courseId || ""} />
        ) : (
          <h3 className="text-3xl tracking-tighter text-accent font-bold">
            {course.price.toLocaleString("en-IN", {
              style: "currency",
              currency: "INR",
              maximumFractionDigits: 0,
            })}
          </h3>
        )}
        <ul className="flex flex-col gap-2 text-sm text-muted">
          {benefits.map((item, index) => (
            <li className="flex items-center gap-2" key={index}>
              <item.icon size={16} className="text-accent" /> {item.text}
            </li>
          ))}
        </ul>

        {isEnrolled ? (
          nextLesson?.isLast ? (
            <Link
              to={`/course/${course.id}/lesson/${nextLesson.firstId}`}
              className={gradientLinkClasses}
            >
              Review Lessons
            </Link>
          ) : nextLesson?.isFirst ? (
            <Link
              to={`/course/${course.id}/lesson/${nextLesson.id}`}
              className={gradientLinkClasses}
            >
              Start Learning
            </Link>
          ) : (
            <Link
              to={`/course/${course.id}/lesson/${nextLesson?.id}`}
              className={gradientLinkClasses}
            >
              Continue
            </Link>
          )
        ) : (
          <Button className={gradientLinkClasses}>Enroll</Button>
        )}
      </div>
    </div>
  );
}

export default CourseStatus;
