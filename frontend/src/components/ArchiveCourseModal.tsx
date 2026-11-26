import { Button, Modal, toast, Tooltip } from "@heroui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Archive, Loader2 } from "lucide-react";
import { updateCourse } from "../services/courses";
import type { Course } from "../types/course";
import useAppStore from "../store";
import type { ApiError } from "../services/api";
import { useApiErrorHandler } from "../hooks/error";

function ArchiveCourseModal({ courseId }: { courseId: number }) {
  const queryClient = useQueryClient();
  const handleError = useApiErrorHandler();

  const { courses, setCourses } = useAppStore();

  const archiveCourseMutation = useMutation<Course, ApiError, FormData>({
    mutationFn: (formData) => updateCourse(courseId, formData),
    onSuccess: () => {
      queryClient.setQueryData(["courses"], (oldData: Course[]) =>
        oldData.map((item) => {
          if (item.id === courseId) {
            return { ...item, status: "archived" };
          }
          return item;
        }),
      );
      setCourses(
        courses.map((item) => {
          if (item.id === courseId) {
            return { ...item, status: "archived" };
          }
          return item;
        }),
      );
    },
    onError: (err) => {
      const { message, description } = handleError(err);
      toast.danger(message, {
        description,
      });
    },
  });

  const handleArchive = () => {
    const formData = new FormData();
    formData.append("status", "archived");
    archiveCourseMutation.mutate(formData);
  };

  return (
    <Modal>
      <Tooltip delay={0}>
        <Button
          className="bg-warning-soft text-warning-soft-foreground"
          size="sm"
          isIconOnly
        >
          {archiveCourseMutation.isPending ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Archive />
          )}
        </Button>
        <Tooltip.Content>
          <p className="font-outfit">Archive</p>
        </Tooltip.Content>
      </Tooltip>
      <Modal.Backdrop>
        <Modal.Container>
          <Modal.Dialog>
            <Modal.Icon className="bg-warning-soft text-warning-soft-foreground mx-auto mb-4">
              <Archive />
            </Modal.Icon>
            <Modal.Header className="items-center text-center">
              <h4 className="text-xl font-outfit font-semibold">
                Archive Course
              </h4>
            </Modal.Header>
            <Modal.Body>
              <p className="text-center">
                Are you sure you want to archive this course? You can unarchive
                it later.
              </p>
            </Modal.Body>
            <Modal.Footer className="flex-col">
              <Button
                className="w-full bg-warning"
                slot="close"
                onClick={handleArchive}
                isDisabled={archiveCourseMutation.isPending}
              >
                {archiveCourseMutation.isPending ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  "Archive"
                )}
              </Button>
              <Button className="w-full" slot="close" variant="ghost">
                Cancel
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

export default ArchiveCourseModal;
