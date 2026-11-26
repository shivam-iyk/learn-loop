import api from "./api";

export const getQuiz = async (lessonId: number | string) => {
  const { data } = await api.get(`/quiz/${lessonId}`);
  return data?.data;
};

export const getAnswers = async (quizId: number | string) => {
  const { data } = await api.get(`/quiz/answers/${quizId}`);
  return data?.data;
};
