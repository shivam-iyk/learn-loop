import MyCourseCard from "../components/MyCourseCard";
import { useMemo, useState } from "react";
import { Button, Chip } from "@heroui/react";
import { AlertTriangle, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import CustomEmptyState from "../components/CustomEmptyState";
import { useQuery } from "@tanstack/react-query";
import { getEnrolledCourses } from "../services/courses";
import type { Course } from "../types/course";
import SearchBar from "../components/SearchBar";
import MyCoursesSkeleton from "../skeletons/MyCourses";
import { useParsedQueryError } from "../hooks/error";

function MyCourses() {
  const { data, isLoading, isError, error } = useQuery<Course[]>({
    queryKey: ["my-courses"],
    queryFn: getEnrolledCourses,
    retry: 3,
  });

  const parsedError = useParsedQueryError(error);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string[]>([]);

  const categories = useMemo(() => {
    if (!data) return [];
    return Array.from(new Set(data?.map((item) => item.category)));
  }, [data]);

  const filteredCourses = useMemo(() => {
    if (!data) return [];
    return data?.filter((item) => {
      const matchesCategory = !filter.length || filter.includes(item.category);
      const matchesSearch =
        !search.length ||
        item.name.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [data, search, filter]);

  return (
    <div className="flex flex-col py-6 gap-6">
      <h3 className="tracking-tighter sm:text-3xl text-2xl font-outfit font-bold">
        My Courses
      </h3>
      <SearchBar value={search} setValue={setSearch} className="md:max-w-3/4" />
      {isLoading ? (
        <MyCoursesSkeleton />
      ) : isError ? (
        <CustomEmptyState
          icon={AlertTriangle}
          title={parsedError?.message || "Something went wrong"}
          description={parsedError?.description || ""}
        />
      ) : (
        <>
          <div className="flex items-center gap-2">
            {categories.map((item, index) => (
              <button
                className="cursor-pointer ring-visible-offset rounded-full"
                onClick={() =>
                  setFilter((prev) =>
                    prev.includes(item)
                      ? prev.filter((i) => i !== item)
                      : [...prev, item],
                  )
                }
                key={index}
              >
                <Chip
                  className={`rounded-full capitalize border border-accent ${filter.includes(item) ? "bg-accent text-white" : "bg-accent-soft text-accent"}`}
                >
                  {item}
                </Chip>
              </button>
            ))}
          </div>
          <div className="grid md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-2">
            {filteredCourses.length > 0 ? (
              filteredCourses.map((item, index) => (
                <MyCourseCard course={item} key={index} />
              ))
            ) : (
              <CustomEmptyState
                icon={BookOpen}
                title="No Courses Found"
                description={
                  search.length > 0
                    ? "Try refining your search"
                    : "You are not enrolled in any courses yet"
                }
                actions={
                  search.length > 0 ? (
                    <Button variant="outline" onClick={() => setSearch("")}>
                      Clear Search
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Link to="/explore">
                        <Button variant="outline">Explore Courses</Button>
                      </Link>
                    </div>
                  )
                }
                containerClassName="min-h-[50vh] md:col-span-3 sm:col-span-2"
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default MyCourses;
