import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { getQuiz } from "../services/quiz";
import { useParsedQueryError } from "../hooks/error";
import CustomEmptyState from "../components/CustomEmptyState";
import {
  AlertTriangle,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import NotFound from "./NotFound";
import QuizSkeleton from "../skeletons/Quiz";
import { useEffect, useState } from "react";
import useAppStore from "../store";
import { Button } from "@heroui/react";
import type { QuizI } from "../types/quiz";
import Options, { type AnswerI } from "../components/Options";
import QuillText from "../components/QuillText";
import SubmitQuiz from "../components/SubmitQuiz";

function Quiz() {
  const navigate = useNavigate();

  const { lessonId, courseId } = useParams();
  const { quiz, setQuiz, toggleMarkForReview } = useAppStore();

  const { data, isLoading, isError, error } = useQuery<QuizI>({
    queryKey: ["quiz", lessonId],
    queryFn: () => getQuiz(lessonId || "0"),
    enabled: !!lessonId || !quiz,
  });

  const parsedError = useParsedQueryError(error);
  const [currentQuestion, setCurrentQuestion] = useState<
    (QuizI["questions"][0] & { index?: number }) | null
  >(null);
  const [answers, setAnswers] = useState<AnswerI[]>([]);

  const getCurrentIdx = () =>
    quiz.questions.findIndex((item) => item.id === currentQuestion?.id);

  const handlePrev = () => {
    const prevIdx = getCurrentIdx() - 1;
    if (prevIdx < 0) return;
    setCurrentQuestion({ ...quiz.questions[prevIdx], index: prevIdx });
  };

  const handleNext = () => {
    const nextIdx = getCurrentIdx() + 1;
    if (nextIdx >= quiz.questions.length) return;
    setCurrentQuestion({ ...quiz.questions[nextIdx], index: nextIdx });
  };

  const handleMarkForReview = (id?: number) => {
    if (id) toggleMarkForReview(id);
    else if (currentQuestion?.id) {
      toggleMarkForReview(currentQuestion?.id);
      handleNext();
    }
  };

  useEffect(() => {
    if (!data) return;
    const questions = data?.questions.sort(() => Math.random() - 0.5);
    setQuiz({
      ...data,
      questions,
    });
    setCurrentQuestion({ ...questions[0], index: 0 });
  }, [data]);

  if (isError && parsedError?.errorCode === "NOT_FOUND") {
    return <NotFound />;
  }

  if (isError) {
    return (
      <CustomEmptyState
        icon={AlertTriangle}
        title={parsedError?.message || ""}
        description={parsedError?.description || ""}
      />
    );
  }

  if (isLoading) {
    return <QuizSkeleton />;
  }

  return (
    <div className="grid md:grid-cols-4 sm:grid-cols-3 grid-cols-1 gap-6 py-6">
      <div className="space-y-2 md:col-span-3 sm:col-span-2">
        <div className="flex flex-col gap-2 p-6 rounded-xl h-fit border">
          <div className="flex items-center justify-between gap-4">
            <p className="font-huninn uppercase text-xs">
              Question {(currentQuestion?.index ?? 0) + 1}
            </p>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleMarkForReview()}
              className="text-warning font-light hover:bg-warning-soft hover:text-warning-soft-foreground"
            >
              <Bookmark size="16" />
              Mark for Review
            </Button>
          </div>
          <h6 className="font-semibold font-outfit tracking-tight sm:text-3xl text-2xl">
            {currentQuestion?.question}
          </h6>
          <Options
            type={currentQuestion?.type}
            questionId={currentQuestion?.id ?? 0}
            options={currentQuestion?.options}
            key={currentQuestion?.id}
            value={
              currentQuestion
                ? answers.find((item) => item.questionId === currentQuestion.id)
                    ?.answer
                : undefined
            }
            onChange={(value) =>
              setAnswers((prev) => {
                if (!currentQuestion) return prev;
                const entry = {
                  type: currentQuestion.type,
                  questionId: currentQuestion.id,
                  answer: value,
                };
                return prev.some((a) => a.questionId === currentQuestion?.id)
                  ? prev.map((a) =>
                      a.questionId === currentQuestion?.id ? entry : a,
                    )
                  : [...prev, entry];
              })
            }
          />
        </div>
        <div className="flex items-center justify-between gap-4 mt-4">
          <Button
            variant="outline"
            onClick={handlePrev}
            isDisabled={currentQuestion?.id === quiz.questions[0].id}
          >
            <ChevronLeft />
            <span className="max-sm:hidden">Previous</span>
          </Button>
          {quiz.questions.at(-1)?.id === currentQuestion?.id ? (
            <SubmitQuiz
              answers={answers}
              quiz={data?.id || ""}
              onSubmit={() => {
                console.log(
                  `/course/${courseId}/lesson/${lessonId}/quiz/${data?.id}/attempt`,
                );
                navigate(
                  `/course/${courseId}/lesson/${lessonId}/quiz/${data?.id}/attempt`,
                );
              }}
            />
          ) : (
            <Button
              onClick={handleNext}
              isDisabled={currentQuestion?.id === quiz.questions.at(-1)?.id}
            >
              <span className="max-sm:hidden">Next</span>
              <ChevronRight />
            </Button>
          )}
        </div>
        <div className="sm:col-span-3 bg-background p-4 rounded-xl">
          <h4 className="text-xl text-accent font-semibold font-outfit tracking-tight mb-2">
            Instructions
          </h4>
          <QuillText text={quiz?.instructions || ""} />
        </div>
      </div>
      <div className="bg-background/50 space-y-4 p-4 rounded-lg h-fit">
        <h5 className="text-huninn font-semibold">Questions</h5>
        <div className="flex flex-col gap-2">
          {quiz?.questions?.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between w-full border rounded-xl font-huninn text-sm pr-1"
            >
              <button
                className="pl-3 py-2 flex-1 text-left cursor-pointer"
                onClick={() => setCurrentQuestion({ ...item, index })}
              >
                Question {index + 1}
              </button>
              {answers?.[index]?.answer && (
                <span className="bg-success-soft text-success rounded-full p-1 mr-1">
                  <Check size="12" strokeWidth="3" />
                </span>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleMarkForReview(item.id)}
                isIconOnly
              >
                <Bookmark
                  className="text-warning"
                  fill={item.markedForReview ? "currentColor" : "none"}
                />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Quiz;
