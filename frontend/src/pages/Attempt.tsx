import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { getAttempt } from "../services/quiz";
import { useParsedQueryError } from "../hooks/error";
import NotFound from "./NotFound";
import CustomEmptyState from "../components/CustomEmptyState";
import AttemptSkeleton from "../skeletons/Attempt";

function Attempt() {
  const { quizId } = useParams();

  const { isLoading, isError, error } = useQuery({
    queryKey: ["attempt", quizId],
    queryFn: () => getAttempt(quizId || ""),
    enabled: !!quizId,
  });

  const parsedError = useParsedQueryError(error);

  if (isLoading) {
    return <AttemptSkeleton />;
  }

  if (isError && parsedError?.errorCode === "NOT_FOUND") {
    return <NotFound />;
  }

  if (isError) {
    return (
      <CustomEmptyState
        variant="error"
        title={parsedError?.message || "Something went wrong"}
        description={parsedError?.description || ""}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 py-6">
      <div className="border p-4 rounded-xl"></div>
    </div>
  );
}

export default Attempt;
