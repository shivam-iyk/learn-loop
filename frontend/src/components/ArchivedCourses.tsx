import { Button, Table, toast, Tooltip } from "@heroui/react";
import {
  ArchiveRestore,
  Layers,
  Loader2,
  ShieldAlert,
  Star,
  Users,
} from "lucide-react";
import RatingStars from "./RatingStars";
import useAppStore from "../store";
import { useMemo } from "react";
import CustomEmptyState from "./CustomEmptyState";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateCourse } from "../services/courses";
import type { Course } from "../types/course";
import type { ApiError } from "../services/api";
import { useApiErrorHandler } from "../hooks/error";

function ArchivedCourses({
  loading,
  isError = false,
  error = null,
}: {
  loading: boolean;
  isError?: boolean;
  error?: any;
}) {
  const queryClient = useQueryClient();
  const handleError = useApiErrorHandler();

  const { courses, setCourses } = useAppStore();

  const unarchiveCourseMutation = useMutation<
    Course,
    ApiError,
    { id: number; formData: FormData }
  >({
    mutationFn: (course) => updateCourse(course.id, course.formData),
    onSuccess: () => {
      queryClient.setQueryData(["courses"], (oldData: Course[]) =>
        oldData.map((item) => {
          if (item.id === unarchiveCourseMutation.variables?.id) {
            return { ...item, status: "published" };
          }
          return item;
        }),
      );
      setCourses(
        courses.map((item) => {
          if (item.id === unarchiveCourseMutation.variables?.id) {
            return { ...item, status: "published" };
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

  const handleUnarchive = (courseId: number) => {
    const formData = new FormData();
    formData.append("status", "published");
    unarchiveCourseMutation.mutate({ id: courseId, formData });
  };

  const archived = useMemo(() => {
    return courses.filter((item) => item.status === "archived");
  }, [courses]);

  return (
    <Table>
      <Table.ScrollContainer>
        <Table.Content aria-label="Team members" className="min-w-[600px]">
          <Table.Header>
            <Table.Column className="font-huninn uppercase" isRowHeader>
              Course
            </Table.Column>
            <Table.Column className="font-huninn uppercase">
              Lessons
            </Table.Column>
            <Table.Column className="font-huninn uppercase">
              Students
            </Table.Column>
            <Table.Column className="font-huninn uppercase">
              Rating
            </Table.Column>
            <Table.Column className="font-huninn uppercase">
              Actions
            </Table.Column>
          </Table.Header>
          <Table.Body
            renderEmptyState={() =>
              loading ? (
                <CustomEmptyState
                  title=""
                  description=""
                  icon={Loader2}
                  iconContainerClassName="bg-transparent"
                  textContainerClassName="hidden"
                  iconClassName="animate-spin"
                  containerClassName="bg-background"
                />
              ) : isError ? (
                <CustomEmptyState
                  icon={ShieldAlert}
                  title="Something went wrong"
                  description={error?.message || "Please try again later"}
                />
              ) : (
                <CustomEmptyState
                  title="No courses found"
                  description=""
                  titleClassName="font-default text-base text-muted"
                  containerClassName="min-h-30 gap-2"
                  iconClassName="text-muted"
                  iconContainerClassName="bg-transparent"
                />
              )
            }
          >
            {archived.map((item, index) => (
              <Table.Row key={index}>
                <Table.Cell className="font-medium">{item.name}</Table.Cell>
                <Table.Cell>
                  <div className="flex items-center gap-2 h-full">
                    <Layers size={16} /> {item.lessons}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="flex items-center gap-2 h-full">
                    <Users size={16} />
                    {item.students_enrolled}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="flex items-center gap-2 h-full">
                    <Star className="text-warning" size={16} />
                    <RatingStars
                      stars={item.rating_sum / item.rating_count || 0}
                      starsClassName="hidden!"
                      size={0}
                    />
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="flex items-center gap-2">
                    <Tooltip>
                      <Button
                        className="bg-success-soft text-success-soft-foreground"
                        size="sm"
                        onClick={() => handleUnarchive(item.id)}
                      >
                        {unarchiveCourseMutation.variables?.id === item.id &&
                        unarchiveCourseMutation.isPending ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          <ArchiveRestore />
                        )}
                      </Button>
                      <Tooltip.Content>
                        <p className="font-outfit">Publish</p>
                      </Tooltip.Content>
                    </Tooltip>
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}

export default ArchivedCourses;
