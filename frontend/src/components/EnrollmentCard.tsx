import { Avatar } from "@heroui/react";
import type { Enrollment } from "./Enrollments";
import { Link } from "react-router-dom";
import { formatDistance } from "date-fns";

function EnrollmentCard({
  user_avatar,
  user_name,
  course_id,
  course_name,
  enrolled_at,
}: Enrollment) {
  return (
    <div className="flex items-center justify-between gap-4 p-2 border border-default rounded-lg">
      <div className="flex gap-4">
        <Avatar className="rounded-full size-10">
          <Avatar.Image src={user_avatar ?? "/avatar-small.png"} />
          <Avatar.Fallback>{user_name[0]}</Avatar.Fallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <h6 className="text-foreground leading-4 font-medium truncate tracking-tight">
            {user_name}
          </h6>
          <Link
            to={`/course/${course_id}`}
            className="text-muted text-xs truncate hover:underline"
          >
            {course_name}
          </Link>
        </div>
      </div>
      <span className="text-xs text-muted truncate">
        {formatDistance(new Date(enrolled_at), new Date(), {
          addSuffix: true,
        })?.replace("about ", "")}
      </span>
    </div>
  );
}

export default EnrollmentCard;
