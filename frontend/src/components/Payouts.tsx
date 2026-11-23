import CustomEmptyState from "./CustomEmptyState";
import { useQuery } from "@tanstack/react-query";
import { getPayouts } from "../services/transactions";
import { ArrowUp, History, TriangleAlert } from "lucide-react";
import type { Transaction } from "../types/transaction";
import { useParsedQueryError } from "../hooks/error";
import PayoutsSkeleton from "../skeletons/Payouts";

function Payouts() {
  const { data, isLoading, isError, error } = useQuery<Transaction[]>({
    queryKey: ["payouts"],
    queryFn: getPayouts,
    staleTime: 15 * 60 * 1000, // 15 minutes
  });

  const parsedError = useParsedQueryError(error);

  if (isLoading) {
    return <PayoutsSkeleton />;
  }

  if (isError) {
    return (
      <div className="p-4 bg-background/60 md:col-span-2 rounded-lg h-fit">
        <h5 className="text-xl font-outfit font-semibold tracking-tight">
          Payouts
        </h5>
        <CustomEmptyState
          title={parsedError?.message || "Something went wrong"}
          description={parsedError?.description || ""}
        />
      </div>
    );
  }

  return (
    <div className="p-4 bg-background/60 md:col-span-2 rounded-lg h-fit">
      <h5 className="text-xl font-outfit font-semibold tracking-tight">
        Payouts
      </h5>
      <div className="flex flex-col gap-3 mt-4">
        {data?.length === 0 ? (
          <CustomEmptyState
            title="No Payouts found"
            description="Your payouts will be shown here"
          />
        ) : (
          data?.map((item, index) => (
            <div
              className="flex items-center justify-between gap-4"
              key={index}
            >
              <div className="flex items-center gap-2">
                <div
                  className={`p-1 rounded-2xl ${item.status === "success" ? "bg-success-soft" : item.status === "failed" ? "bg-danger-soft" : "bg-warning-soft"}`}
                >
                  {item.status === "success" ? (
                    <ArrowUp className="text-success" size={20} />
                  ) : item.status === "failed" ? (
                    <TriangleAlert className="text-danger" size={20} />
                  ) : (
                    <History className="text-warning" size={20} />
                  )}
                </div>
                <div>
                  <p className="font-medium leading-3">
                    Credited to account XX-{item.account}
                  </p>
                  <span className="text-muted text-xs">
                    {new Date(item.created_at).toLocaleDateString("en-IN", {
                      dateStyle: "long",
                    })}
                  </span>
                </div>
              </div>
              <p
                className={`text-xl font-semibold ${item.status === "success" ? "text-success" : item.status === "failed" ? "text-danger" : "text-warning"}`}
              >
                {item.amount.toLocaleString("en-IN", {
                  style: "currency",
                  currency: "INR",
                  maximumFractionDigits: 0,
                })}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Payouts;
