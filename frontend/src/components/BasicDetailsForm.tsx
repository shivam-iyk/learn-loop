import {
  Button,
  FieldError,
  Form,
  Input,
  Label,
  TextField,
  toast,
} from "@heroui/react";
import { useEffect, useState } from "react";
import { nameSchema } from "../schema/auth";
import RichTextField from "../components/RichTextField";
import SkillField from "./SkillField";
import { bioSchema } from "../schema/user";
import useAppStore from "../store";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateDetails } from "../services/user";
import type { ApiError } from "../services/api";
import { useApiErrorHandler } from "../hooks/error";
import { useCurrentUser } from "../hooks/auth";
import { Loader2 } from "lucide-react";
import type { UserI } from "../types/user";

interface FormI {
  name: string;
  bio: string;
  skills: string[];
}

interface Body {
  name?: string;
  bio?: string | null;
  skills?: string[] | null;
}

function BasicDetailsForm() {
  const queryClient = useQueryClient();
  const handleError = useApiErrorHandler();

  const { user, setDetails } = useAppStore();
  const { refetch, isFetching } = useCurrentUser();

  const updateDetailsMutation = useMutation<
    { name: string; bio: string | null; skills: string[] | null },
    ApiError,
    Body
  >({
    mutationFn: updateDetails,
    onSuccess: (data) => {
      setDetails(data);
      queryClient.setQueryData(["user"], (oldData: UserI) => ({
        ...oldData,
        ...data,
      }));
      toast.success("Details updated successfully");
    },
    onError: (err) => {
      const { message, description } = handleError(err);
      toast.danger(message, {
        description,
      });
    },
  });

  const [form, setForm] = useState<FormI>({
    name: user.name,
    bio: user.bio || "",
    skills: user.skills || [],
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    let data: Body = {};
    if (user.name !== form.name) data.name = form.name;

    if (form.bio !== (user.bio ?? "") && form.bio !== "") {
      data.bio = form.bio;
    }

    if (
      form.skills.length > 0 &&
      (user.skills === null ||
        form.skills.length !== user.skills.length ||
        !form.skills.every((item) => user.skills?.includes(item)))
    ) {
      data.skills = form.skills;
    }

    updateDetailsMutation.mutate(data);
  };

  useEffect(() => {
    if (isFetching) return;
    if (!user.id) refetch();
  }, [user]);

  useEffect(() => {
    setForm({
      name: user.name,
      bio: user.bio || "",
      skills: user.skills || [],
    });
  }, [user.name, user.bio, user.skills]);

  return (
    <Form
      className="space-y-6 scroll-mt-20"
      id="basic-details"
      onSubmit={handleSubmit}
    >
      <TextField
        name="name"
        autoComplete="name"
        value={form.name}
        onChange={(value) => setForm((prev) => ({ ...prev, name: value }))}
        validate={(value) => {
          const result = nameSchema.safeParse(value);
          return result.success ? null : result.error.issues[0].message;
        }}
      >
        <Label>
          Name <span className="text-danger text-sm">*</span>
        </Label>
        <Input placeholder="Your full name" />
        <FieldError />
      </TextField>
      <RichTextField
        value={form.bio}
        onChange={(value) => setForm((prev) => ({ ...prev, bio: value }))}
        label="Bio"
        placeholder="Tell about you"
        validate={(value) => {
          const result = bioSchema.safeParse(value);
          return result.success ? null : result.error.issues[0].message;
        }}
      />
      <SkillField
        skills={form.skills}
        setSkills={(skills) => setForm((prev) => ({ ...prev, skills }))}
      />
      <Button
        type="submit"
        className="min-w-20"
        isDisabled={
          updateDetailsMutation.isPending ||
          (user.name === form.name &&
            (user.bio || "") === form.bio &&
            (user.skills || []).length === form.skills.length &&
            (user.skills || []).every((item) => form.skills.includes(item)))
        }
      >
        {updateDetailsMutation.isPending ? (
          <Loader2 className="animate-spin" />
        ) : (
          "Update"
        )}
      </Button>
    </Form>
  );
}

export default BasicDetailsForm;
