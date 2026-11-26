import QuillText from "./QuillText";
import { useQuery } from "@tanstack/react-query";
import { getQuiz } from "../services/quiz";
import StartQuizSkeleton from "../skeletons/StartQuiz";
import CustomEmptyState from "./CustomEmptyState";
import { useParsedQueryError } from "../hooks/error";
import { AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";

function StartQuiz({
  courseId,
  lessonId,
}: {
  courseId: string | number;
  lessonId: string | number;
}) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["quiz", lessonId],
    queryFn: () => getQuiz(lessonId),
    enabled: !!lessonId,
  });

  const parsedError = useParsedQueryError(error);

  if (isLoading) {
    return <StartQuizSkeleton />;
  }

  if (isError) {
    return (
      <CustomEmptyState
        icon={AlertTriangle}
        title={parsedError?.message || "Something went wrong"}
        description={parsedError?.description || ""}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4 mt-4">
      {data?.instructions && (
        <>
          <h3 className="font-outfit text-xl text-accent font-semibold">
            Instructions
          </h3>
          <QuillText text={data.instructions} />
        </>
      )}
      <ul>
        <li>
          <span className="font-semibold font-inter-tight">Passing Mark:</span>{" "}
          {data?.pass_mark}
        </li>
        <li>
          <span className="font-semibold font-inter-tight">Total Questions:</span>{" "}
          {data?.questions?.length}
        </li>
      </ul>
      <Link
        to={`/course/${courseId}/lesson/${lessonId}/quiz/${data?.id}`}
        className="button button--primary"
      >
        Start Quiz
      </Link>
    </div>
  );
}

export default StartQuiz;
