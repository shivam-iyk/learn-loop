import { CreditCard, Hash, Landmark, User } from "lucide-react";
import EditBankAccount from "./EditBankAccount";
import { useQuery } from "@tanstack/react-query";
import { getAccount } from "../services/account";
import { useParsedQueryError } from "../hooks/error";
import BankAccountSkeleton from "../skeletons/BankAccount";

export interface BankAccountI {
  id: number;
  name: string;
  bank_name: string;
  account_number: string;
  ifsc_code: string;
  created_at: string;
}

function BankAccount() {
  const { data, isLoading, isError, error } = useQuery<BankAccountI>({
    queryKey: ["bank-account"],
    queryFn: getAccount,
    staleTime: 30 * 60 * 1000,
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const parsedError = useParsedQueryError(error);

  if (isLoading) {
    return <BankAccountSkeleton />;
  }

  if (isError) {
    return (
      <div className="bg-background p-4 h-fit rounded-lg">
        <div className="flex items-center justify-between">
          <h5 className="text-xl font-outfit font-semibold tracking-tight">
            Bank Account
          </h5>
        </div>
        <p
          className={`
            mt-2
            ${
              parsedError?.errorCode === "NOT_FOUND"
                ? "text-warning"
                : "text-danger"
            }`}
        >
          {parsedError?.errorCode === "NOT_FOUND"
            ? "No Bank Account Saved"
            : parsedError?.message}
        </p>
        <EditBankAccount
          buttonText="Add Account"
          buttonVariant="primary"
          buttonClassName="mt-4 w-full"
        />
      </div>
    );
  }

  return (
    <div className="bg-background p-4 h-fit rounded-lg">
      <div className="flex items-center justify-between">
        <h5 className="text-xl font-outfit font-semibold tracking-tight">
          Bank Account
        </h5>
        <EditBankAccount
          defaultValues={data}
          buttonText="Edit"
          buttonClassName="text-accent"
        />
      </div>
      <div className="space-y-3 mt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Landmark /> Bank
          </div>
          {data?.bank_name}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard /> Account Number
          </div>
          XXXX-{data?.account_number}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Hash /> IFSC Code
          </div>
          {data?.ifsc_code}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User /> Name
          </div>
          {data?.name}
        </div>
      </div>
    </div>
  );
}

export default BankAccount;
