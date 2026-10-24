import {
  Button,
  Description,
  FieldError,
  Form,
  Input,
  InputOTP,
  Label,
  Modal,
  TextField,
  toast,
} from "@heroui/react";
import React, { useEffect, useRef, useState } from "react";
import { emailSchema, otpSchema } from "../schema/auth";
import useAppStore from "../store";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateEmail } from "../services/user";
import type { ApiError } from "../services/api";
import { useApiErrorHandler } from "../hooks/error";
import { AlertTriangle, Loader2 } from "lucide-react";
import { resendVerificationCode } from "../services/auth";
import type { UserI } from "../types/user";

function UpdateEmail() {
  const timerRef = useRef<number | null>(null);
  const handleError = useApiErrorHandler();
  const queryClient = useQueryClient();

  const { user, setEmail } = useAppStore();

  const [creds, setCreds] = useState({
    email: "",
    code: "",
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [timer, setTimer] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const sendCodeMutation = useMutation<{}, ApiError, string>({
    mutationFn: () => resendVerificationCode(user.email),
    onSuccess: () => {
      startTimer();
      setModalOpen(true);
      toast.success("Code sent successfully");
    },
    onError: (err) => {
      endTimer();
      const { message, description } = handleError(err);
      toast.danger(message, {
        description,
        indicator: <AlertTriangle size={16} />,
      });
    },
  });

  const updateEmailMutation = useMutation<
    { email: string },
    ApiError,
    { code: string | number; email: string }
  >({
    mutationFn: updateEmail,
    onSuccess: (data) => {
      setEmail(data?.email);
      setModalOpen(false);
      setCreds({
        email: "",
        code: "",
      });
      endTimer();
      queryClient.setQueryData(["user"], (oldData: UserI) => ({
        ...oldData,
        email: data?.email,
      }));
    },
    onError: (err) => {
      const { message, description } = handleError(err);
      toast.danger(message, {
        description,
      });
    },
  });

  const startTimer = () => {
    endTimer();
    setTimer(60);

    timerRef.current = setInterval(
      () =>
        setTimer((prev) => {
          if (prev <= 1) {
            endTimer();
            return 0;
          }

          return prev - 1;
        }),
      1000,
    );
  };

  const endTimer = () => {
    if (!timerRef.current) return;
    clearInterval(timerRef.current);
    timerRef.current = null;
    setTimer(0);
  };

  const handleContinue = async (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault();

    if (timer > 0) {
      setModalOpen(true);
      return;
    }

    sendCodeMutation.mutate(creds.email);
  };

  const handleSubmit = (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault();

    const result = otpSchema.safeParse(creds.code);
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    } else {
      setError(null);
    }

    updateEmailMutation.mutate(creds);
  };

  useEffect(() => {
    () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  return (
    <div
      className="flex flex-col bg-background/50 p-6 gap-6 rounded-xl scroll-mt-20"
      id="update-email"
    >
      <h5 className="md:text-2xl text-xl font-outfit font-semibold tracking-tight">
        Update Email
      </h5>
      <Form className="space-y-4" onSubmit={handleContinue}>
        <TextField name="current-email" value={user.email} isDisabled>
          <Label>
            Current Email <span className="text-danger text-sm">*</span>
          </Label>
          <Input placeholder="mail@user.com" />
          <FieldError />
        </TextField>
        <TextField
          name="new-email"
          value={creds.email}
          onChange={(value) => setCreds((prev) => ({ ...prev, email: value }))}
          validate={(value) => {
            const result = emailSchema.safeParse(value);
            return result.success ? null : result.error.issues[0].message;
          }}
        >
          <Label>
            New Email <span className="text-danger text-sm">*</span>
          </Label>
          <Input placeholder="new@user.com" />
          <Description className="text-muted text-xs">
            We'll send you verification code to both the emails to update your
            email
          </Description>
          <FieldError />
        </TextField>
        <Button
          type="submit"
          className="min-w-20"
          isDisabled={sendCodeMutation.isPending}
        >
          {sendCodeMutation.isPending ? (
            <Loader2 className="animate-spin" />
          ) : (
            "Continue"
          )}
        </Button>
      </Form>
      <Modal>
        <Modal.Backdrop
          isDismissable={false}
          isOpen={modalOpen}
          onOpenChange={setModalOpen}
        >
          <Modal.Container>
            <Modal.Dialog>
              <Modal.CloseTrigger isDisabled={updateEmailMutation.isPending} />
              <Modal.Header className="gap-1">
                <h4 className="text-xl font-outfit tracking-tight font-bold text-center">
                  Update Email
                </h4>
                <p className="text-sm leading-5 text-muted text-center">
                  Please enter the code sent to your new email address
                </p>
              </Modal.Header>
              <Modal.Body className="overflow-x-hidden">
                <form
                  className="space-y-4 mt-4 w-full"
                  onSubmit={handleSubmit}
                  onInvalid={(e) => console.log(e)}
                >
                  <TextField
                    name="new-email"
                    value={creds.email}
                    onChange={(value) =>
                      setCreds((prev) => ({ ...prev, email: value }))
                    }
                    validate={(value) => {
                      const result = emailSchema.safeParse(value);
                      return result.success
                        ? null
                        : result.error.issues[0].message;
                    }}
                  >
                    <Label>
                      New Email <span className="text-danger text-sm">*</span>
                    </Label>
                    <Input
                      placeholder="new@user.com"
                      className="bg-background-secondary"
                    />
                    <FieldError />
                  </TextField>
                  <div className="space-y-0">
                    <span className="label">
                      OTP <span className="text-danger">*</span>
                    </span>
                    <InputOTP
                      name="code"
                      value={creds.code}
                      onChange={(value) =>
                        setCreds((prev) => ({ ...prev, code: value }))
                      }
                      className="mt-2"
                      maxLength={6}
                      isInvalid={!!error}
                    >
                      <InputOTP.Group className="flex justify-evenly gap-4 w-full *:bg-background-secondary p-1">
                        <InputOTP.Slot index={0} className="font-normal" />
                        <InputOTP.Slot index={1} className="font-normal" />
                        <InputOTP.Slot index={2} className="font-normal" />
                        <InputOTP.Slot index={3} className="font-normal" />
                        <InputOTP.Slot index={4} className="font-normal" />
                        <InputOTP.Slot index={5} className="font-normal" />
                      </InputOTP.Group>
                    </InputOTP>
                    {error && <p className="text-xs text-danger">{error}</p>}
                  </div>
                </form>
              </Modal.Body>
              <Modal.Footer className="flex-col">
                <Button
                  className="w-full"
                  onClick={() => handleSubmit()}
                  isDisabled={updateEmailMutation.isPending}
                >
                  {updateEmailMutation.isPending ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    "Update"
                  )}
                </Button>
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => handleContinue()}
                  isDisabled={
                    sendCodeMutation.isPending ||
                    updateEmailMutation.isPending ||
                    timer > 0
                  }
                >
                  {sendCodeMutation.isPending ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <span>Resend {timer > 0 && `(${timer})`}</span>
                  )}
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}

export default UpdateEmail;
