import React, { useRef } from "react";
import useAppStore from "../store";
import { Avatar, Button, Modal, toast } from "@heroui/react";
import { CircleX, Loader2, RefreshCcw } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { removeAvatar, updateAvatar } from "../services/user";
import type { ApiError } from "../services/api";
import { useApiErrorHandler } from "../hooks/error";
import type { UserI } from "../types/user";

function UpdateAvatar() {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const queryClient = useQueryClient();
  const handleError = useApiErrorHandler();
  const { user, setAvatar } = useAppStore();

  const updateAvatarMutation = useMutation<
    { avatar: string },
    ApiError,
    FormData
  >({
    mutationFn: (formData) => updateAvatar(formData),
    onSuccess: (data) => {
      setAvatar(data?.avatar);
      queryClient.setQueryData(["user"], (oldData: UserI) => ({
        ...oldData,
        avatar: data?.avatar,
      }));
    },
    onError: (err) => {
      const { message, description } = handleError(err);
      toast.danger(message, {
        description: description,
      });
    },
  });

  const removeAvatarMutation = useMutation<
    { avatar: string },
    ApiError,
    string | null
  >({
    mutationFn: () => removeAvatar(),
    onSuccess: () => {
      queryClient.setQueryData(["user"], (oldData: UserI) => ({
        ...oldData,
        avatar: null,
      }));
    },
    onError: (err) => {
      if (removeAvatarMutation.variables) {
        setAvatar(removeAvatarMutation.variables);
      }
      const { message, description } = handleError(err);
      toast.danger(message, {
        description: description,
      });
    },
  });

  const handleUpdate = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const file = e.target.files[0];

    // file greater than 50MB
    if (file.size > 50_000_000) {
      toast.danger("File size must be within 50 MB");
      return;
    }

    const avatar = URL.createObjectURL(file);
    setAvatar(avatar);

    const formData = new FormData();
    formData.append("avatar", e.target.files[0]);
    updateAvatarMutation.mutate(formData);
  };

  const handleRemove = () => {
    if (updateAvatarMutation.isPending) return;
    removeAvatarMutation.mutate(user.avatar);
    setAvatar(null);
  };

  return (
    <Modal>
      <Modal.Trigger className="active:transform-none ring-visible-offset w-fit rounded-full">
        <div className="relative">
          {updateAvatarMutation.isPending && (
            <Loader2 className="animate-spin absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 p-1 size-fit" />
          )}
          <Avatar
            id="update-avatar"
            className={`rounded-full size-40 scroll-mt-20 ${updateAvatarMutation.isPending ? "opacity-50" : ""}`}
          >
            <Avatar.Image src={user.avatar ?? "/avatar-big.png"} />
            <Avatar.Fallback className="text-5xl">
              {user.name[0]}
            </Avatar.Fallback>
          </Avatar>
        </div>
      </Modal.Trigger>
      <Modal.Backdrop>
        <Modal.Container size="sm">
          <Modal.Dialog>
            <Modal.CloseTrigger />
            <Modal.Header>
              <h5 className="text-xl font-outfit font-semibold tracking-tight text-center">
                Profile Picture
              </h5>
            </Modal.Header>
            <Modal.Body>
              <input
                type="file"
                ref={inputRef}
                onChange={handleUpdate}
                accept="image/png,image/jpg"
                className="size-0 opacity-0"
              />
              <div className="relative">
                {updateAvatarMutation.isPending && (
                  <Loader2 className="animate-spin text-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 p-1 size-fit" />
                )}
                <img
                  src={user.avatar || "/avatar-big.png"}
                  className={`size-60 mx-auto object-cover rounded-full ${updateAvatarMutation.isPending ? "opacity-50" : ""}`}
                />
              </div>
            </Modal.Body>
            <Modal.Footer className="justify-center max-md:flex-col">
              <Button
                className="w-full"
                onClick={() => inputRef.current?.click()}
                isDisabled={updateAvatarMutation.isPending}
              >
                <RefreshCcw />
                Replace
              </Button>
              {user.avatar && (
                <Button
                  slot="close"
                  className="w-full"
                  variant="danger"
                  isDisabled={user.avatar === "/avatar-small.png"}
                  onClick={handleRemove}
                >
                  <CircleX />
                  Remove
                </Button>
              )}
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

export default UpdateAvatar;
