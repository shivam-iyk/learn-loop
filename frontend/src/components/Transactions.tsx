import { Avatar, Chip, Pagination, Table } from "@heroui/react";
import { useSearchParams } from "react-router-dom";
import useAppStore from "../store";
import { getPageNumbers } from "../lib/helpers";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getInstructorTransacations } from "../services/transactions";
import CustomEmptyState from "./CustomEmptyState";
import TransactionsSkeleton from "../skeletons/Transactions";
import { useParsedQueryError } from "../hooks/error";
import { AlertTriangle } from "lucide-react";
import type { Transaction } from "../types/transaction";

function Transactions() {
  const { data, isLoading, isError, error } = useQuery<Transaction[]>({
    queryKey: ["transactions"],
    queryFn: getInstructorTransacations,
    staleTime: 10 * 1000 * 60, // 10 minutes
    retry: 3,
  });

  const parsedError = useParsedQueryError(error);

  const { pagination, setPagination } = useAppStore();

  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const transactions = searchParams.get("transactions");
    setPagination({ ...pagination, page: parseInt(transactions || "1") });
  }, [searchParams]);

  if (isLoading) {
    return <TransactionsSkeleton />;
  }

  if (isError) {
    return (
      <div className="flex flex-col gap-4 bg-background/50 rounded-lg p-4">
        <h5 className="text-xl font-outfit font-semibold tracking-tight">
          Transactions
        </h5>
        <div className="flex flex-col">
          <CustomEmptyState
            icon={AlertTriangle}
            title={parsedError?.message || "Something went wrong"}
            description={parsedError?.description || ""}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 bg-background/50 rounded-lg p-4">
      <h5 className="text-xl font-outfit font-semibold tracking-tight">
        Transactions
      </h5>
      <div className="flex flex-col">
        {data?.length === 0 ? (
          <CustomEmptyState
            title="No Transactions"
            description="Your transactions will appear here"
          />
        ) : (
          <Table>
            <Table.ScrollContainer>
              <Table.Content>
                <Table.Header>
                  <Table.Column>User</Table.Column>
                  <Table.Column>Type</Table.Column>
                  <Table.Column>Status</Table.Column>
                  <Table.Column>Course</Table.Column>
                  <Table.Column>Transaction ID</Table.Column>
                  <Table.Column>Amount</Table.Column>
                </Table.Header>
                <Table.Body>
                  {data?.map((item, index) => (
                    <Table.Row key={index}>
                      <Table.Cell>
                        <div className="flex items-center gap-2 h-full">
                          <Avatar className="rounded-full size-5">
                            <Avatar.Image
                              src={item.user_avatar || "/avatar-small.png"}
                            />
                            <Avatar.Fallback>
                              {item.user_name[0]}
                            </Avatar.Fallback>
                          </Avatar>
                          {item.user_name}
                        </div>
                      </Table.Cell>
                      <Table.Cell className="capitalize">
                        {item.type}
                      </Table.Cell>
                      <Table.Cell>
                        <Chip
                          className={`text-xs rounded-full uppercase font-cal-sans ${item.status === "success" ? "bg-success-soft text-success-soft-foreground" : "bg-warning-soft text-warning-soft-foreground"}`}
                        >
                          {item.status}
                        </Chip>
                      </Table.Cell>
                      <Table.Cell className="truncate min-w-20">
                        {item.course_name}
                      </Table.Cell>
                      <Table.Cell className="truncate min-w-20">
                        {item.transaction_id}
                      </Table.Cell>
                      <Table.Cell className="text-accent font-medium">
                        ₹{item.amount}
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        )}
        {/* <div
            //   className="flex items-center justify-between first:border-0 border-t gap-4 py-2"
            //   key={index}
            // >
            //   <div className="flex items-center gap-2">
            //     <Avatar className="rounded-full" size="md">
            //       <Avatar.Image src={item.user_avatar ?? "/avatar-small.png"} />
            //       <Avatar.Fallback>{item.user_name[0]}</Avatar.Fallback>
            //     </Avatar>
            //     <div>
            //       <div className="flex items-center gap-2">
            //         <p className="font-medium leading-4">{item.user_name}</p>
            //         <Chip className={`rounded-full capitalize`}>
            //           {item.type}
            //         </Chip>
            //       </div>
            //       <span className="text-muted text-sm">{item.course_name}</span>
            //     </div>
            //   </div>
            //   <div className="flex flex-col items-end">
            //     <p className="text-accent text-xl font-semibold">
            //       {item.amount.toLocaleString("en-IN", {
            //         style: "currency",
            //         currency: "INR",
            //         maximumFractionDigits: 0,
            //       })}
            //     </p>
            //     <span className="text-muted text-xs">
            //       {new Date(item.created_at).toLocaleDateString("en-IN")}
            //     </span>
            //   </div>
            // </div> */}
      </div>
      {pagination.pages > 1 && (
        <Pagination className="mt-4 justify-center">
          <Pagination.Content className="max-sm:mx-auto">
            <Pagination.Item>
              <Pagination.Previous
                isDisabled={pagination.page === 1}
                onClick={() =>
                  setSearchParams({
                    transactions: (pagination.page - 1).toString(),
                  })
                }
              >
                <Pagination.PreviousIcon />
                <span className="max-sm:hidden">Back</span>
              </Pagination.Previous>
            </Pagination.Item>
            <div className="flex gap-1">
              {getPageNumbers(pagination).map((page, i) =>
                page === "ellipsis" ? (
                  <Pagination.Item key={`ellipsis-${i}`}>
                    <Pagination.Ellipsis />
                  </Pagination.Item>
                ) : (
                  <Pagination.Item key={page}>
                    <Pagination.Link
                      isActive={page === pagination.page}
                      onPress={() =>
                        setSearchParams({ transactions: page.toString() })
                      }
                    >
                      {page}
                    </Pagination.Link>
                  </Pagination.Item>
                ),
              )}
            </div>
            <Pagination.Item>
              <Pagination.Next
                onClick={() =>
                  setSearchParams({
                    transactions: (pagination.page + 1).toString(),
                  })
                }
                isDisabled={pagination.page === pagination.pages}
              >
                <span className="max-sm:hidden">Next</span>
                <Pagination.NextIcon />
              </Pagination.Next>
            </Pagination.Item>
          </Pagination.Content>
        </Pagination>
      )}
    </div>
  );
}

export default Transactions;
