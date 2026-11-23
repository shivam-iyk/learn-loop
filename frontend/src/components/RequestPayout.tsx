import {
  Button,
  Description,
  FieldError,
  Form,
  Input,
  Label,
  TextField,
  toast,
} from "@heroui/react";
import React, { useState } from "react";
import { amountSchema } from "../schema/transactions";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { requestPayout } from "../services/transactions";
import { useApiErrorHandler } from "../hooks/error";
import type { Transaction } from "../types/transaction";
import { Loader2 } from "lucide-react";
import type { UserI } from "../types/user";

function RequestPayout() {
  const queryClient = useQueryClient();
  const handleError = useApiErrorHandler();

  const [amount, setAmount] = useState("");

  const requestPayoutMutation = useMutation({
    mutationFn: requestPayout,
    onSuccess: (data: { payout: Transaction; wallet: number }) => {
      toast.success("Payout requested", {
        description: "Credited within 24 hours",
      });
      const { wallet, payout } = data;
      console.log(payout, wallet);
      if (payout) {
        queryClient.setQueryData(["payouts"], (oldData: Transaction[]) => [
          ...(oldData || []),
          payout,
        ]);
      }
      queryClient.setQueryData(["user"], (oldData: UserI) => ({
        ...oldData,
        wallet,
      }));
      setAmount("");
    },
    onError: (err) => {
      const { message, description } = handleError(err);
      toast.danger(message, {
        description,
      });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    requestPayoutMutation.mutate(amount);
  };

  return (
    <Form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <h3 className="text-xl font-outfit font-semibold tracking-tight">
        Request Payout
      </h3>
      <TextField
        name="amount"
        type="number"
        value={amount}
        onChange={(value) => setAmount(value)}
        validate={(value) => {
          const result = amountSchema.safeParse(value);
          return result.success ? null : result.error.issues[0].message;
        }}
      >
        <Label>
          Amount <span className="text-danger text-sm">*</span>
        </Label>
        <Input placeholder="Enter amount" />
        <Description>
          Payouts will be credited within 24 hrs of request if it&apos;s not
          blocked.
        </Description>
        <FieldError />
      </TextField>
      <Button
        className="w-full"
        type="submit"
        isDisabled={requestPayoutMutation.isPending}
      >
        {requestPayoutMutation.isPending ? (
          <Loader2 className="animate-spin" />
        ) : (
          "Request"
        )}
      </Button>
    </Form>
  );
}

export default RequestPayout;
