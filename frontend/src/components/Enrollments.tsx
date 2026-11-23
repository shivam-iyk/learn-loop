import { Modal } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { getRecentEnrollments } from "../services/instructor";
import EnrollmentCard from "./EnrollmentCard";
import EnrollmentCardSkeleton from "../skeletons/EnrollmentCard";

export interface Enrollment {
  id: number;
  course_name: string;
  course_id: number;
  user_avatar: string;
  user_name: string;
  enrolled_at: string;
}

function Enrollments() {
  const { data, isLoading } = useQuery<Enrollment[]>({
    queryKey: ["recent-enrollments"],
    queryFn: getRecentEnrollments,
    staleTime: 15 * 1000 * 60, // 15 minutes
  });

  return (
    <div className="bg-background/70 p-4 rounded-lg w-full">
      <h4 className="text-xl font-outfit font-semibold tracking-tight">
        Enrollments
      </h4>
      <div className="flex flex-col gap-2 mt-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, index) => (
              <EnrollmentCardSkeleton key={index} />
            ))
          : data
              ?.slice(0, 4)
              .map((item, index) => <EnrollmentCard {...item} key={index} />)}
        {data && data.length > 4 && (
          <Modal>
            <Modal.Trigger className="w-fit ring-visible rounded">
              <button
                tabIndex={-1}
                className="text-accent hover:underline text-sm w-fit p-1"
              >
                Show All
              </button>
            </Modal.Trigger>
            <Modal.Backdrop>
              <Modal.Container>
                <Modal.Dialog>
                  <Modal.CloseTrigger />
                  <Modal.Header>
                    <h4 className="text-xl font-outfit tracking-tighter font-semibold">
                      Enrollments
                    </h4>
                  </Modal.Header>
                  <Modal.Body className="text-black">
                    <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto">
                      {data?.map((item, index) => (
                        <EnrollmentCard {...item} key={index} />
                      ))}
                    </div>
                  </Modal.Body>
                </Modal.Dialog>
              </Modal.Container>
            </Modal.Backdrop>
          </Modal>
        )}
      </div>
    </div>
  );
}

export default Enrollments;
