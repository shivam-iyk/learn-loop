import type { AnswerI } from "../components/Options";
import api from "./api";

export const getQuiz = async (
  lessonId?: number | string,
  quizId?: number | string,
) => {
  const { data } = await api.get(
    `/quiz${quizId ? `?quizId=${quizId}` : `?lessonId=${lessonId}`}`,
  );
  return data?.data;
};

export const getAnswers = async (quizId: number | string) => {
  const { data } = await api.get(`/quiz/answers/${quizId}`);
  return data?.data;
};

export const evaluateQuiz = async (body: {
  quiz: string | number;
  answers: AnswerI[];
}) => {
  const { data } = await api.post("/quiz/attempt", body);
  return data?.data;
};

export const getAttempt = async (quizId: string | number) => {
  const { data } = await api.get(`/quiz/${quizId}/attempt`);
  return data?.data;
};
