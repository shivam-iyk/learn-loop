import { Table, toast } from "@heroui/react";
import { Edit2, Layers, Loader2, ShieldAlert } from "lucide-react";
import DiscardDraftModal from "./DiscardDraftModal";
import PublishCourseModal from "./PublishCourseModal";
import { useMemo } from "react";
import useAppStore from "../store";
import CustomEmptyState from "./CustomEmptyState";
import { Link } from "react-router-dom";

function DraftCourses({
  loading,
  isError = false,
  error = null,
}: {
  loading: boolean;
  isError?: boolean;
  error?: any;
}) {
  const { courses } = useAppStore();

  const drafts = useMemo(() => {
    return courses.filter((item) => item.status === "draft");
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
            <Table.Column className="font-huninn uppercase">Price</Table.Column>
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
            {drafts?.map((item, index) => (
              <Table.Row key={index}>
                <Table.Cell className="font-medium">{item.name}</Table.Cell>
                <Table.Cell>
                  <div className="flex items-center gap-2 h-full">
                    <Layers size={16} /> {item.lessons}
                  </div>
                </Table.Cell>
                <Table.Cell className="text-accent text-lg">
                  {item.price.toLocaleString("en-IN", {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 0,
                  })}
                </Table.Cell>
                <Table.Cell>
                  <div className="flex items-center gap-2">
                    <PublishCourseModal
                      courseId={item.id}
                      disabled={item.lessons === 0}
                      handleDisabledClick={() =>
                        toast.warning("Course cannot be published", {
                          description:
                            "Please add one or more lessons to publish",
                        })
                      }
                    />
                    <Link
                      to={`/create-course/${item.id}`}
                      className="button button--icon-only bg-warning-soft text-warning-soft-foreground"
                    >
                      <Edit2 size={16} />
                    </Link>
                    <DiscardDraftModal courseId={item.id} />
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

export default DraftCourses;
