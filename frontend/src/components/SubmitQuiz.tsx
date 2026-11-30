import { AlertDialog, Button, toast } from "@heroui/react";
import { ChevronRight, Loader2 } from "lucide-react";
import type { AnswerI } from "./Options";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { evaluateQuiz } from "../services/quiz";
import { useApiErrorHandler } from "../hooks/error";
import type { ApiError } from "../services/api";

export interface AttemptI {
  id: number;
  quiz: number;
  user_id: number;
  score: string;
  total_marks: number;
  created_at: string;
  passed: boolean;
  answers: AnswerI[];
}

function SubmitQuiz({
  quiz,
  answers,
  onSubmit,
}: {
  quiz: string | number;
  answers: AnswerI[];
  onSubmit: () => void;
}) {
  const queryClient = useQueryClient();
  const handleError = useApiErrorHandler();

  const submitQuizMutation = useMutation<
    AttemptI,
    ApiError,
    { quiz: string | number; answers: AnswerI[] }
  >({
    mutationFn: evaluateQuiz,
    onSuccess: (data) => {
      onSubmit();
      queryClient.setQueryData(["attempt", data.id], data);
    },
    onError: (err) => {
      const { message, description } = handleError(err);
      toast.danger(message, { description });
    },
  });

  const handleSubmit = () => {
    if (!quiz) {
      toast.danger("Something went wrong");
      console.log("Quiz id not found", quiz);
    }
    submitQuizMutation.mutate({ quiz, answers });
  };

  return (
    <AlertDialog>
      <Button>
        Submit <ChevronRight />
      </Button>
      <AlertDialog.Backdrop isDismissable={false}>
        <AlertDialog.Container>
          <AlertDialog.Dialog>
            <AlertDialog.Header>
              <AlertDialog.Heading className="font-outfit text-xl">
                Ready to Submit?
              </AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              Once you submit, you won't be able to change your answers. Take a
              moment to check that you've attempted every question and reviewed
              any you marked.
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button
                variant="outline"
                slot="close"
                isDisabled={submitQuizMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                isDisabled={submitQuizMutation.isPending}
              >
                {submitQuizMutation.isPending ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  "Confirm"
                )}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );
}

export default SubmitQuiz;
