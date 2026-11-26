import useAppStore from "../store";
import { Link } from "react-router-dom";

function NotFound() {
  const { user } = useAppStore();

  return (
    <div className="fixed top-0 left-0 min-h-screen w-full bg-background flex flex-col items-center justify-center gap-4">
      <img
        src="/not-found.svg"
        className="w-1/3 object-contain"
        draggable={false}
      />
      <p className="font-outfit text-2xl font-bold tracking-tight">
        Looks like you&apos;re lost
      </p>
      <Link
        to={user?.role === "student" ? "/home" : "/dashboard"}
        className="button button--primary"
      >
        {user?.role === "student" ? "Home" : "Dashboard"}
      </Link>
    </div>
  );
}

export default NotFound;
