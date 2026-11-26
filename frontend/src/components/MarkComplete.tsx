import useAppStore from "../store";
import { Button, toast } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Loader2 } from "lucide-react";
import {
  getProgress,
  markComplete,
  markIncomplete,
} from "../services/progress";
import type { LessonProgress } from "../types/progress";
import type { ApiError } from "../services/api";
import { useApiErrorHandler } from "../hooks/error";
import { useEffect, useMemo } from "react";

function MarkComplete({
  lessonId,
  className = "",
}: {
  lessonId: number | string;
  className?: string;
}) {
  const queryClient = useQueryClient();
  const { course, user, updateProgress, setProgress } = useAppStore();

  const { data, isLoading } = useQuery({
    queryKey: ["progress", course.id],
    queryFn: () => getProgress(course.id),
    retry: 1,
    enabled: !!course.id,
  });

  const updateProgressCache = (progress: LessonProgress) => {
    queryClient.setQueryData(
      ["progress", course?.id],
      (oldData: LessonProgress[]) => {
        const progressExists = oldData.find((item) => item.id === progress?.id);
        if (progressExists) {
          return oldData.map((item) => {
            if (item.id === progress?.id) return data;
            return item;
          });
        }
        return [...oldData, progress];
      },
    );
  };

  const handleError = useApiErrorHandler();
  const markCompleteMutation = useMutation<
    LessonProgress,
    ApiError,
    { lessonId: string | number; courseId: number }
  >({
    mutationFn: markComplete,
    onSuccess: (data) => {
      updateProgress(data);
      updateProgressCache(data);
    },
    onError: (err) => {
      const { message, description } = handleError(err);
      toast.danger(message, {
        description,
      });
    },
  });

  const markIncompleteMutation = useMutation<
    LessonProgress,
    ApiError,
    { lessonId: string | number; courseId: number }
  >({
    mutationFn: markIncomplete,
    onSuccess: (data) => {
      updateProgress(data);
      updateProgressCache(data);
    },
    onError: (err) => {
      const { message, description } = handleError(err);
      toast.danger(message, {
        description,
      });
    },
  });

  const isCompleted = useMemo(() => {
    if (!data) return false;
    return data?.some(
      (item: LessonProgress) =>
        item.course === course.id &&
        item.lesson === Number(lessonId) &&
        item.completed,
    );
  }, [data, course, lessonId]);

  useEffect(() => {
    if (!data) return;
    setProgress(data);
  }, [data]);

  if (course.owner === user.id) {
    return null;
  }

  if (isCompleted) {
    return (
      <Button
        variant="secondary"
        className={className}
        onClick={() =>
          markIncompleteMutation.mutate({ courseId: course.id, lessonId })
        }
        isDisabled={markIncompleteMutation.isPending || isLoading}
      >
        {markIncompleteMutation.isPending ? (
          <Loader2 className="animate-spin" />
        ) : (
          <>
            <CheckCircle2 />
            Mark Incomplete
          </>
        )}
      </Button>
    );
  }

  return (
    <Button
    className={className}
      onClick={async () =>
        markCompleteMutation.mutate({ courseId: course.id, lessonId })
      }
      isDisabled={markCompleteMutation.isPending || isLoading}
    >
      {markCompleteMutation.isPending ? (
        <Loader2 className="animate-spin" />
      ) : (
        <>
          <CheckCircle2 />
          Mark Complete
        </>
      )}
    </Button>
  );
}

export default MarkComplete;
