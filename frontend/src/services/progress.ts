import api from "./api";

export const getProgressSummary = async (courseId: string | number) => {
  const { data } = await api.get(`/progress/summary/${courseId}`);
  return data?.data;
};
export const getProgress = async (courseId: string | number) => {
  const { data } = await api.get(`/progress/${courseId}`);
  return data?.data;
};

export const markComplete = async (body: {
  courseId: string | number;
  lessonId: string | number;
}) => {
  const { data } = await api.post("/progress/mark-complete", body);
  return data?.data;
};

export const markIncomplete = async (body: {
  courseId: string | number;
  lessonId: string | number;
}) => {
  const { data } = await api.put("/progress/mark-incomplete", body);
  return data?.data;
};
