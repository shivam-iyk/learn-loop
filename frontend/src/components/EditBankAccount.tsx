import {
  Button,
  cn,
  FieldError,
  Input,
  Label,
  Modal,
  Surface,
  TextField,
  toast,
  type ButtonVariants,
} from "@heroui/react";
import { useEffect, useState } from "react";
import { accountNumber, bankName, ifscCode, name } from "../schema/account";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteAccount, saveAccount, updateAccount } from "../services/account";
import type { ApiError } from "../services/api";
import type { BankAccountI } from "./BankAccount";
import { Loader2 } from "lucide-react";
import { useApiErrorHandler } from "../hooks/error";

function EditBankAccount({
  defaultValues,
  buttonText,
  buttonClassName = "",
  buttonVariant = "ghost",
}: {
  defaultValues?: {
    bank_name: string;
    account_number: string;
    ifsc_code: string;
    name: string;
  };
  buttonText: string;
  buttonClassName?: string;
  buttonVariant?: ButtonVariants["variant"];
}) {
  const queryClient = useQueryClient();
  const handleError = useApiErrorHandler();

  const [form, setForm] = useState({
    bankName: "",
    accountNumber: "",
    confirmAccountNumber: "",
    ifscCode: "",
    name: "",
  });
  const [open, setOpen] = useState(false);

  const saveAccountMutation = useMutation<
    BankAccountI,
    ApiError,
    { name: string; bankName: string; accountNumber: string; ifscCode: string }
  >({
    mutationFn: saveAccount,
    onSuccess: (data) => {
      queryClient.setQueryData(["bank-account"], data);
      toast.success("Bank account saved");
      setOpen(false);
    },
    onError: (err) => {
      const { message, description } = handleError(err);
      toast.danger(message, {
        description,
      });
    },
  });

  const updateAccountMutation = useMutation<
    BankAccountI,
    ApiError,
    {
      name?: string;
      bankName?: string;
      accountNumber?: string;
      ifscCode?: string;
    }
  >({
    mutationFn: updateAccount,
    onSuccess: (data) => {
      queryClient.setQueryData(["bank-account"], data);
      toast.success("Bank account updated");
      setOpen(false);
    },
    onError: (err) => {
      const { message, description } = handleError(err);
      toast.danger(message, {
        description,
      });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["bank-account"] });
      toast.success("Bank account deleted");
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
    if (defaultValues) {
      updateAccountMutation.mutate(form);
      return;
    }
    saveAccountMutation.mutate(form);
  };

  useEffect(() => {
    if (!defaultValues) return;
    setForm({
      bankName: defaultValues?.bank_name,
      name: defaultValues.name,
      ifscCode: defaultValues.ifsc_code,
      accountNumber: "",
      confirmAccountNumber: "",
    });
  }, [defaultValues]);

  return (
    <Modal isOpen={open} onOpenChange={(open) => setOpen(open)}>
      <Button variant={buttonVariant} className={cn(buttonClassName)}>
        {buttonText}
      </Button>
      <Modal.Backdrop isDismissable={false}>
        <Modal.Container>
          <Modal.Dialog>
            {defaultValues?.account_number && <Modal.CloseTrigger />}
            <Modal.Header>
              <Modal.Heading className="font-outfit font-semibold tracking-tight text-center text-xl">
                Edit Bank Account
              </Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <Surface variant="default">
                <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                  <TextField
                    className="w-full"
                    name="bank-name"
                    variant="secondary"
                    value={form.bankName}
                    onChange={(value) =>
                      setForm((prev) => ({ ...prev, bankName: value }))
                    }
                    validate={(value) => {
                      const result = bankName.safeParse(value);
                      return result.success
                        ? null
                        : result.error.issues[0]?.message;
                    }}
                  >
                    <Label>Bank Name</Label>
                    <Input placeholder="Your bank name" />
                    <FieldError />
                  </TextField>
                  <TextField
                    className="w-full"
                    name="account"
                    variant="secondary"
                    value={form.accountNumber}
                    onChange={(value) =>
                      setForm((prev) => ({ ...prev, accountNumber: value }))
                    }
                    validate={(value) => {
                      const result = accountNumber.safeParse(value);
                      return result.success
                        ? null
                        : result.error.issues[0]?.message;
                    }}
                  >
                    <Label>Account Number</Label>
                    <Input placeholder="Your account number" />
                    <FieldError />
                  </TextField>
                  <TextField
                    className="w-full"
                    name="confirm-account"
                    variant="secondary"
                    value={form.confirmAccountNumber}
                    onChange={(value) =>
                      setForm((prev) => ({
                        ...prev,
                        confirmAccountNumber: value,
                      }))
                    }
                    validate={(value) => {
                      const result = accountNumber
                        .refine(
                          (data) => String(data) === form.accountNumber,
                          "Account numbers do not match",
                        )
                        .safeParse(value);
                      return result.success
                        ? null
                        : result.error.issues[0]?.message;
                    }}
                  >
                    <Label>Confirm Account Number</Label>
                    <Input placeholder="Confirm your account number" />
                    <FieldError />
                  </TextField>
                  <TextField
                    className="w-full"
                    name="ifsc"
                    variant="secondary"
                    value={form.ifscCode}
                    onChange={(value) =>
                      setForm((prev) => ({ ...prev, ifscCode: value }))
                    }
                    validate={(value) => {
                      const result = ifscCode.safeParse(value);
                      return result.success
                        ? null
                        : result.error.issues[0]?.message;
                    }}
                  >
                    <Label>IFSC Code</Label>
                    <Input placeholder="Your IFSC Code" />
                    <FieldError />
                  </TextField>
                  <TextField
                    className="w-full"
                    name="name"
                    variant="secondary"
                    value={form.name}
                    onChange={(value) =>
                      setForm((prev) => ({ ...prev, name: value }))
                    }
                    validate={(value) => {
                      const result = name.safeParse(value);
                      return result.success
                        ? null
                        : result.error.issues[0]?.message;
                    }}
                  >
                    <Label>Name</Label>
                    <Input placeholder="Your name" />
                    <FieldError />
                  </TextField>
                  <div className="flex flex-col gap-2 mt-2 p-1">
                    {defaultValues ? (
                      <Button
                        className="w-full"
                        type="submit"
                        isDisabled={
                          updateAccountMutation.isPending ||
                          deleteAccountMutation.isPending
                        }
                      >
                        {updateAccountMutation.isPending ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          "Update"
                        )}
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        type="submit"
                        isDisabled={
                          saveAccountMutation.isPending ||
                          deleteAccountMutation.isPending
                        }
                      >
                        {saveAccountMutation.isPending ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          "Save"
                        )}
                      </Button>
                    )}
                    {defaultValues ? (
                      <Button
                        variant="danger-soft"
                        type="button"
                        className="w-full"
                        onClick={() => deleteAccountMutation.mutate()}
                        isDisabled={
                          deleteAccountMutation.isPending ||
                          updateAccountMutation.isPending
                        }
                      >
                        {deleteAccountMutation.isPending ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          "Delete Account"
                        )}
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        slot="close"
                        variant="secondary"
                        type="button"
                        onClick={() =>
                          setForm({
                            name: "",
                            bankName: "",
                            ifscCode: "",
                            accountNumber: "",
                            confirmAccountNumber: "",
                          })
                        }
                        isDisabled={
                          saveAccountMutation.isPending ||
                          deleteAccountMutation.isPending
                        }
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              </Surface>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

export default EditBankAccount;
