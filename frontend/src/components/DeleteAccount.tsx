import {
  Button,
  Input,
  Label,
  Modal,
  TextArea,
  TextField,
  toast,
} from "@heroui/react";
import { useNavigate } from "react-router-dom";
import { issueSchema, problemSchema } from "../schema/feedback";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteAccount } from "../services/user";
import { useApiErrorHandler } from "../hooks/error";
import { createReport } from "../services/report";
import type { ApiError } from "../services/api";
import type { Report } from "../types/report";
import ImageInput from "./ImageInput";
import { Loader2 } from "lucide-react";

interface ReportForm {
  open: boolean;
  issue: string;
  problem: string;
  image: File | null;
}

function DeleteAccount() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const handleError = useApiErrorHandler();

  const [report, setReport] = useState<ReportForm>({
    open: false,
    issue: "",
    problem: "",
    image: null,
  });

  const deleteAccountMutation = useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      navigate("/");
      queryClient.clear();
      queryClient.invalidateQueries();
    },
    onError: (err) => {
      const { message, description } = handleError(err);
      toast.danger(message, {
        description,
      });
    },
  });

  const createReportMutation = useMutation<Report, ApiError, FormData>({
    mutationFn: createReport,
    onSuccess: (data) => {
      queryClient.setQueryData(["reports"], (oldData: Report[]) => [
        ...oldData,
        data,
      ]);
      toast.success("Report submitted successfully", {
        description:
          "Thanks for letting us know. We'll review your report and take appropriate action.",
      });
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

    const formData = new FormData();
    formData.append("issue", report.issue);
    formData.append("problem", report.problem);
    if (report.image) formData.append("image", report.image);

    createReportMutation.mutate(formData);
  };

  return (
    <div
      className="flex flex-col gap-4 bg-danger-soft border border-danger-soft-hover p-6 rounded-xl scroll-mt-20"
      id="delete-account"
    >
      <h5 className="md:text-2xl text-xl font-outfit font-semibold tracking-tight text-danger">
        Delete Account
      </h5>
      <div>
        <p className="max-sm:text-sm text-danger-soft-foreground">
          We&apos;re sorry to see you go—if you have feedback, we&apos;d love to
          hear it.
        </p>
        <p className="max-sm:text-sm text-danger-soft-foreground mt-1">
          We're sorry to see you go. If something isn't working as expected, or
          you have a concern, we'd love to hear about it.
        </p>
        <p className="max-sm:text-sm text-danger-soft-foreground mt-1">
          Your account will be permanently deleted after 72 hours. You can
          cancel the deletion anytime by logging back in. After this period,
          deletion is final and cannot be undone.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Modal>
          <Button variant="danger">Delete Account</Button>
          <Modal.Backdrop isDismissable={false}>
            <Modal.Container>
              <Modal.Dialog>
                <Modal.Header>
                  <h4 className="text-xl text-center font-outfit tracking-tight font-semibold">
                    Delete Account
                  </h4>
                </Modal.Header>
                <Modal.Body>
                  <p className="text-sm text-muted">
                    Are you sure you want to delete your account?
                  </p>
                  <p className="text-sm">
                    Your account will be scheduled for deletion after{" "}
                    <strong>30 days</strong>. If you log in within this period,
                    you can cancel the deletion and continue using your account.
                  </p>
                  <p className="text-sm text-danger">
                    Otherwise, your account will be permanently deleted after 30
                    days.
                  </p>
                </Modal.Body>
                <Modal.Footer className="flex-col">
                  <Button
                    className="w-full"
                    slot="close"
                    onClick={() =>
                      setReport((prev) => ({ ...prev, open: true }))
                    }
                  >
                    Report Problem
                  </Button>
                  <Button variant="ghost" className="w-full">
                    {deleteAccountMutation.isPending ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      "Delete"
                    )}
                  </Button>
                </Modal.Footer>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal>
        <Modal
          isOpen={report.open}
          onOpenChange={(open) => setReport((prev) => ({ ...prev, open }))}
        >
          <Button variant="danger-soft">Report a Problem</Button>
          <Modal.Backdrop>
            <Modal.Container>
              <Modal.Dialog>
                <div className="space-y-0 mb-4">
                  <h4 className="text-xl text-center font-outfit tracking-tight font-semibold">
                    Report
                  </h4>
                  <p className="text-sm text-muted text-center">
                    Describe the issue and attach a screenshot if needed
                  </p>
                </div>
                <Modal.Body>
                  <form className="space-y-4" onSubmit={handleSubmit}>
                    <TextField
                      name="issue"
                      value={report.issue}
                      onChange={(value) =>
                        setReport((prev) => ({ ...prev, issue: value }))
                      }
                      validate={(value) => {
                        const result = issueSchema.safeParse(value);
                        return result.success
                          ? null
                          : result.error.issues[0].message;
                      }}
                    >
                      <Label>
                        Issue <span className="text-danger text-sm">*</span>
                      </Label>
                      <Input
                        placeholder="What issue you're facing"
                        className=" bg-background-secondary"
                      />
                    </TextField>
                    <TextField
                      name="problem"
                      value={report.problem}
                      onChange={(value) =>
                        setReport((prev) => ({ ...prev, problem: value }))
                      }
                      validate={(value) => {
                        const result = problemSchema.safeParse(value);
                        return result.success
                          ? null
                          : result.error.issues[0].message;
                      }}
                    >
                      <Label>
                        Problem <span className="text-danger text-sm">*</span>
                      </Label>
                      <TextArea
                        placeholder="Tell us more more about the issue"
                        className="max-h-[50vh] bg-background-secondary"
                      />
                    </TextField>
                    <ImageInput
                      label="Image"
                      image={report.image}
                      setImage={(image) =>
                        setReport((prev) => ({ ...prev, image }))
                      }
                    />
                    <div className="flex flex-col gap-2">
                      <Button className="w-full">Submit</Button>
                      <Button variant="ghost" className="w-full" slot="close">
                        Cancel
                      </Button>
                    </div>
                  </form>
                </Modal.Body>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal>
      </div>
    </div>
  );
}

export default DeleteAccount;
