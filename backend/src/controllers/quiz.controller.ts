import { Request, Response } from "express";
import asyncHandler from "../utils/AsyncHandler";
import { lessonIdSchema, quizIdSchema } from "../schemas/param.schema";
import ApiError from "../utils/ApiError";
import { query } from "../db";
import ApiResponse from "../utils/ApiResponse";
import { evaluateQuizSchema } from "../schemas/quiz.schema";

const getQuiz = asyncHandler(async (req: Request, res: Response) => {
  const id = req.user?.id;
  const role = req.user?.role;
  if (!id) {
    throw new ApiError(400, "Unauthorized request", ["UNAUTHORIZED"]);
  }

  const parsed = quizIdSchema
    .partial()
    .extend(lessonIdSchema.partial().shape)
    .refine((data) => !!data.quizId || !!data.lessonId, {
      message: "Either quizId or lessonId is required",
    })
    .safeParse(req.query);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((err) => err.message);
    throw new ApiError(400, "Validation Error", errors);
  }

  const { quizId, lessonId } = parsed.data;

  if (!quizId && !lessonId) {
    throw new ApiError(400, "Either quiz id or lesson id is required", [
      "INVALID_PARAMS",
    ]);
  }

  const { rows: quiz } = await query(
    `SELECT *
    FROM quizzes
    WHERE lesson = $1 OR id = $2`,
    [lessonId, quizId],
  );

  if (!quiz[0]) {
    throw new ApiError(404, "Quiz not found", ["NOT_FOUND"]);
  }

  if (role === "student") {
    const { rows: enrollment } = await query(
      `SELECT e.id 
      FROM enrollments e
      JOIN courses c ON c.id = e.course
      JOIN lessons l ON l.course = c.id
      WHERE l.id = $1 AND e.user_id = $2`,
      [quiz[0]?.lesson, id],
    );
    if (!enrollment[0]) {
      throw new ApiError(401, "You are not enrolled to this course", [
        "NOT_ENROLLED",
      ]);
    }
  } else if (role === "instructor") {
    const { rows: course } = await query(
      `SELECT c.owner 
      FROM courses c
      JOIN lessons l ON c.id = l.course
      WHERE l.id = $1`,
      [quiz[0]?.lesson],
    );
    if (course[0]?.owner !== id) {
      throw new ApiError(401, "You cannot access these resources", [
        "UNAUTHORIZED",
      ]);
    }
  }

  const populateQuestionFields =
    role === "student" ? "id, quiz, question, type, created_at" : "*";

  const { rows: questions } = await query(
    `SELECT ${populateQuestionFields} 
    FROM questions
    WHERE quiz = $1`,
    [quiz[0]?.id],
  );

  const questionIds = questions?.map((item) => item?.id);

  const populateOptionFields =
    role === "student" ? "id, option, question, match_option" : "*";

  const { rows: options } = await query(
    `SELECT ${populateOptionFields} 
    FROM options
    WHERE question = ANY($1::int[])`,
    [questionIds],
  );

  const data = {
    ...quiz[0],
    questions: questions?.map((q) => ({
      ...q,
      options: options
        .filter((o) => o?.question === q?.id)
        .map(({ match_option, ...option }) =>
          role === "student" &&
          typeof match_option === "number" &&
          match_option % 2 !== 0
            ? { ...option, match_option }
            : option,
        ),
    })),
  };

  return res
    .status(200)
    .json(new ApiResponse(200, data, "Quiz found successfully"));
});

const getAnswers = asyncHandler(async (req: Request, res: Response) => {
  const id = req.user?.id;
  const role = req.user?.role;
  if (!id || role !== "student") {
    throw new ApiError(400, "Unauthorized request", ["UNAUTHORIZED"]);
  }

  const parsed = quizIdSchema.safeParse(req.params);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((err) => err.message);
    throw new ApiError(400, "Validation Error", errors);
  }
  const { quizId } = parsed.data;

  const { rows: quiz } = await query(
    `SELECT id
    FROM quizzes
    WHERE id = $1`,
    [quizId],
  );

  if (!quiz[0]?.id) {
    throw new ApiError(404, "Quiz not found");
  }

  const { rows: questions } = await query(
    `SELECT id, answer
    FROM questions 
    WHERE quiz = $1`,
    [quizId],
  );

  const questionIds = questions.map((item) => item?.id);

  const { rows: options } = await query(
    `SELECT id, correct, correct_order, match_option_id, question
    FROM options
    WHERE question = ANY($1::int[])`,
    [questionIds],
  );

  const data = {
    questions: questions?.map((q) => {
      return {
        ...q,
        options: options.filter((o) => o?.question === q?.id),
      };
    }),
  };

  return res
    .status(200)
    .json(new ApiResponse(200, data, "Quiz found successfully"));
});

const evaluateQuiz = asyncHandler(async (req: Request, res: Response) => {
  const id = req?.user?.id;
  if (!id) throw new ApiError(400, "Unauthorized request", ["UNAUTHORIZED"]);

  const parsed = evaluateQuizSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((err) => err.message);
    throw new ApiError(400, "Validation Error", errors);
  }

  const { quiz: quizId, answers } = parsed.data;

  const { rows: quiz } = await query(
    `SELECT pass_mark
    FROM quizzes
    WHERE id = $1`,
    [quizId],
  );
  if (!quiz[0]?.pass_mark) {
    throw new ApiError(404, "Quiz not found", ["NOT_FOUND"]);
  }

  const { rows: questions } = await query(
    `SELECT id, question, answer, type
    FROM questions
    WHERE quiz = $1`,
    [quizId],
  );

  const questionIds = questions.map((item) => item.id);

  const { rows: options } = await query(
    `SELECT *
    FROM options
    WHERE question = ANY($1::int[])`,
    [questionIds],
  );

  const updatedQuestions = questions.map((q) => {
    return {
      ...q,
      options: options.filter((o) => o?.question === q?.id),
    };
  });

  let score = 0;
  const results: {
    type: string;
    marks: number;
    question: string;
    selected: unknown;
    correct?: unknown;
    isCorrect: boolean;
    questionId: number;
    answer: boolean | string | number | number[];
  }[] = [];
  const answerMap = new Map(answers.map((a) => [a.questionId, a]));

  updatedQuestions.forEach((q) => {
    const a = answerMap.get(q.id);
    if (!a) return;

    const options = q.options ?? [];
    let marks = 0;
    let correct: unknown = null;
    let selected: unknown = null;

    switch (q.type) {
      case "fill": {
        if (
          typeof a.answer === "string" &&
          typeof q.answer === "string" &&
          a.answer.trim().toLowerCase() === q.answer.trim().toLowerCase()
        ) {
          score += 1;
          marks = 1;
          selected = q.answer;
        } else {
          selected = a.answer;
          correct = q.answer;
        }
        break;
      }

      case "true_false": {
        if (String(a.answer).toLowerCase() === String(q.answer).toLowerCase()) {
          score += 1;
          marks = 1;
          selected = a.answer;
        } else {
          selected = a.answer;
          correct = q.answer;
        }
        break;
      }

      case "single_choice": {
        const correctOption = options.find(
          (o: { correct?: boolean }) => o?.correct,
        );
        if (!correctOption) break;
        const selectedOption = options.find(
          (o: { id: number }) => o.id === a.answer,
        );
        if (correct && correctOption.id === a.answer) {
          score += 1;
          marks = 1;
          selected = selectedOption?.option;
        } else {
          selected = selectedOption?.option ?? null;
          correct = correctOption.option;
        }
        break;
      }

      case "multiple_choice": {
        if (!Array.isArray(a.answer)) break;
        const correctOptions = options.filter(
          (o: { correct?: boolean }) => o?.correct,
        );
        if (correctOptions.length === 0) break;

        const correctIds = correctOptions.map((o: { id: number }) => o.id);
        const selectedIds = new Set(a.answer);

        const right = correctIds.filter((id: number) =>
          selectedIds.has(id),
        ).length;
        const wrong = a.answer.filter((id) => !correctIds.includes(id)).length;

        marks = Math.max(0, right / correctIds.length);
        score += marks;

        const correctAnswers = correctOptions.map(
          (o: { option: string }) => o.option,
        );
        const selectedAnswers = a.answer.map(
          (id) => options.find((o: { id: number }) => o.id === id)?.option,
        );

        selected = selectedAnswers;
        correct = marks === 1 ? null : correctAnswers;
        break;
      }

      case "order": {
        if (!Array.isArray(a.answer)) break;

        const sortedOptions = [...options].sort(
          (x, y) => x.correct_order - y.correct_order,
        );

        if (!sortedOptions.length) break;

        const correctOrder = sortedOptions.map((o) => o.id);
        const correctAnswers = sortedOptions.map((o) => o.option);

        const answer = a.answer;
        const inPlace = correctOrder.filter((id, i) => answer[i] === id).length;

        marks =
          a.answer.length === correctOrder.length
            ? inPlace / correctOrder.length
            : 0;

        score += marks;

        selected = a.answer.map(
          (id) =>
            options.find((o: { id: number }) => o.id === id)?.option ?? null,
        );

        correct = marks === 1 ? null : correctAnswers;
        break;
      }

      case "match": {
        if (!Array.isArray(a.answer)) break;

        const sortedOptions = [...options].sort(
          (x, y) => x.match_option - y.match_option,
        );

        if (!sortedOptions.length || sortedOptions.length % 2 !== 0) break;

        const correctOrder = sortedOptions.map((o) => o.id);

        const correctAnswers = sortedOptions
          .filter((_, i) => i % 2 === 1)
          .map((o) => o.option);

        const totalPairs = correctOrder.length / 2;

        const answer = a.answer;
        const inPlace = correctOrder.filter(
          (id, i) => i % 2 === 1 && answer[i] === id,
        ).length;

        marks =
          a.answer.length === correctOrder.length ? inPlace / totalPairs : 0;

        score += marks;

        selected = a.answer.map(
          (id) =>
            options.find((o: { id: number }) => o.id === id)?.option ?? null,
        );

        correct = marks === 1 ? null : correctAnswers;
        break;
      }
    }
    results.push({
      marks,
      selected,
      correct,
      type: q.type,
      questionId: q.id,
      answer: a.answer,
      question: q.question,
      isCorrect: marks === 1,
    });
  });

  const { rows: attemptExists } = await query(
    `SELECT * 
    FROM attempts 
    WHERE quiz = $1 AND user_id = $2`,
    [quizId, id],
  );

  const { pass_mark } = quiz[0];
  const passed = score > pass_mark;

  if (attemptExists[0]) {
    const { rows: updatedQuiz } = await query(
      `UPDATE attempts
      SET score = $1, answers = $2, total_marks = $3, created_at = $4, passed = $5
      WHERE quiz = $6 AND user_id = $7
      RETURNING *`,
      [
        score,
        JSON.stringify(results),
        questions.length,
        new Date(),
        passed,
        quizId,
        id,
      ],
    );

    return res
      .status(200)
      .json(new ApiResponse(200, updatedQuiz, "Attempt updated successfully"));
  }

  const { rows: savedQuiz } = await query(
    `INSERT INTO attempts(quiz, user_id, score, answers, total_marks, passed)
    VALUES($1, $2, $3, $4, $5, $6) 
    RETURNING *`,
    [quizId, id, score, JSON.stringify(results), questions.length, passed],
  );

  return res
    .status(200)
    .json(new ApiResponse(200, savedQuiz, "Attempt saved successfully"));
});

const getAttempt = asyncHandler(async (req: Request, res: Response) => {
  const id = req?.user?.id;
  if (!id) throw new ApiError(400, "Unauthorized request", ["UNAUTHORIZED"]);

  const parsed = quizIdSchema.safeParse(req.params);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((err) => err.message);
    throw new ApiError(400, "Validation Error", errors);
  }

  const { quizId } = parsed.data;

  const { rows: attempt } = await query(
    `SELECT *
    FROM attempts
    WHERE quiz = $1 AND user_id = $2`,
    [quizId, id],
  );

  if (!attempt[0]) {
    throw new ApiError(404, "Attempt not found", ["NOT_FOUND"]);
  }

  return res
    .status(200)
    .json(new ApiResponse(200, attempt, "Attempt found successfully"));
});

export { getQuiz, getAnswers, evaluateQuiz, getAttempt };
