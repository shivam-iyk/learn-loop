import {
  Button,
  Checkbox,
  FieldError,
  Form,
  Input,
  Label,
  TextField,
  toast,
} from "@heroui/react";
import { useState } from "react";
import { passwordSchema } from "../schema/auth";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { updatePassword } from "../services/user";
import type { ApiError } from "../services/api";
import { useApiErrorHandler } from "../hooks/error";
import { AlertTriangle, Loader2 } from "lucide-react";

function ChangePassword() {
  const handleError = useApiErrorHandler();

  const [showPwd, setShowPwd] = useState(false);
  const [password, setPassword] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const updatePasswordMutation = useMutation<
    {},
    ApiError,
    {
      currentPassword: string;
      newPassword: string;
    }
  >({
    mutationFn: updatePassword,
    onSuccess: () => {
      setPassword({
        current: "",
        new: "",
        confirm: "",
      });
      toast.success("Password updated successfully");
    },
    onError: (err) => {
      const { message, description } = handleError(err);
      toast.danger(message, {
        description,
        indicator: <AlertTriangle size={16} />,
      });
    },
  });

  const handleSubmit = (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault();

    updatePasswordMutation.mutate({
      currentPassword: password.current,
      newPassword: password.new,
    });
  };

  return (
    <div
      className="space-y-4 border border-default p-6 rounded-xl scroll-mt-20"
      id="change-password"
    >
      <h5 className="md:text-2xl text-xl font-outfit font-semibold tracking-tight">
        Change Password
      </h5>
      <Form className="space-y-4" onSubmit={handleSubmit}>
        <TextField
          type={showPwd ? "text" : "password"}
          name="current-password"
          value={password.current}
          onChange={(value) =>
            setPassword((prev) => ({ ...prev, current: value }))
          }
          validate={(value) => {
            const result = passwordSchema.safeParse(value);
            return result.success ? null : result.error.issues[0].message;
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <Label>
              Current Password <span className="text-danger text-sm">*</span>
            </Label>
            <Link
              to="/forgot-password?ref=profile"
              className="hover:underline underline-offset-2 text-sm text-muted"
            >
              Forgot Password?
            </Link>
          </div>
          <Input placeholder="Current Password" />
          <FieldError />
        </TextField>
        <TextField
          type={showPwd ? "text" : "password"}
          name="new-password"
          value={password.new}
          onChange={(value) => setPassword((prev) => ({ ...prev, new: value }))}
          validate={(value) => {
            const result = passwordSchema.safeParse(value);
            return result.success ? null : result.error.issues[0].message;
          }}
        >
          <Label>
            New Password <span className="text-danger text-sm">*</span>
          </Label>
          <Input placeholder="New Password" />
          <FieldError />
        </TextField>
        <TextField
          type={showPwd ? "text" : "password"}
          name="confirm-new-password"
          value={password.confirm}
          onChange={(value) =>
            setPassword((prev) => ({ ...prev, confirm: value }))
          }
          validate={(value) => {
            const result = passwordSchema.safeParse(value);
            return result.success ? null : result.error.issues[0].message;
          }}
        >
          <Label>
            Confirm Password <span className="text-danger text-sm">*</span>
          </Label>
          <Input placeholder="Confirm New Password" />
          <FieldError />
        </TextField>
        <Checkbox
          name="show-password"
          isSelected={showPwd}
          onChange={setShowPwd}
        >
          <Checkbox.Content className="flex flex-row items-center gap-2 text-sm">
            <Checkbox.Control>
              <Checkbox.Indicator />
            </Checkbox.Control>
            Show Password
          </Checkbox.Content>
        </Checkbox>
        <Button
          type="submit"
          className="min-w-20"
          isDisabled={updatePasswordMutation.isPending}
        >
          {updatePasswordMutation.isPending ? (
            <Loader2 className="animate-spin" />
          ) : (
            "Update"
          )}
        </Button>
      </Form>
    </div>
  );
}

export default ChangePassword;
