import type { StateCreator } from "zustand";
import type { CourseSlice } from "../types/course";

export const createCourseSlice: StateCreator<CourseSlice> = (set) => ({
  loading: false,
  sort: "latest",
  pagination: {
    page: 1,
    pages: 1,
    limit: 10,
    total: 0,
  },
  setPagination: (pagination) => {
    set({ pagination });
  },
  setSort: (sort) => {
    set({ sort });
  },
  search: "",
  setSearch: (search) => set({ search }),
  filters: {
    price: [0, 100_000],
    categories: [],
    duration: new Set(),
    rating: 0,
    lessons: [0, -1],
  },
  setFilters: (filters: CourseSlice["filters"]) => {
    set({ filters });
  },
  course: {
    id: 0,
    name: "",
    tagline: "",
    description: "",
    owner: 0,
    is_banned: false,
    status: "draft",
    students_enrolled: 0,
    ban_reason: null,
    skills: null,
    cover: "",
    category: "",
    language: "en",
    price: 0,
    rating_sum: 0,
    rating_count: 0,
    owner_name: "",
    owner_avatar: "",
    lessons: 0,
    created_at: "",
  },
  setCourse: (course) => {
    set({ course });
  },
  enrolledCourses: [],
  setEnrolledCourses: (courses) => set({ enrolledCourses: courses }),
  progress: [],
  progressSummary: { completed: 0, total: 0, course: 0 },
  updateProgress: (progressItem) =>
    set(({ progress }) => {
      const exists = progress.some((item) => item.id === progressItem.id);

      return {
        progress: exists
          ? progress.map((item) =>
              item.id === progressItem.id ? progressItem : item,
            )
          : [...progress, progressItem],
      };
    }),
  setProgress: (progress) => set({ progress }),
  setProgressSummary: (progressSummary) => set({ progressSummary }),
  courses: [],
  setCourses: (courses) => {
    set({ courses });
  },
  suggestedCourses: [],
  recentCourses: [],
  setSuggestedCourses: (courses) => set({ suggestedCourses: courses }),
  setRecentCourses: (courses) => set({ recentCourses: courses }),
});
