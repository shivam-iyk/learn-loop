import { Request, Response } from "express";
import { query } from "../db";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/AsyncHandler";
import { courseIdSchema, lessonIdSchema } from "../schemas/param.schema";

const getProgress = asyncHandler(async (req: Request, res: Response) => {
  const id = req.user?.id;
  if (!id) throw new ApiError(400, "Unauthorized request", ["UNAUTHORIZED"]);

  const parsed = courseIdSchema.safeParse(req.params);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((err) => err.message);
    throw new ApiError(400, "Validation Error", errors);
  }
  const { courseId } = parsed.data;

  const { rows: progress } = await query(
    "SELECT * FROM lesson_progress WHERE user_id = $1 AND course = $2",
    [id, courseId],
  );

  if (!progress) {
    throw new ApiError(404, "Progress not found", ["NOT_FOUND"]);
  }

  return res
    .status(200)
    .json(new ApiResponse(200, progress, "Progress found successfully"));
});

const getProgressSummary = asyncHandler(async (req: Request, res: Response) => {
  const id = req.user?.id;
  if (!id) throw new ApiError(400, "Unauthorized request", ["UNAUTHORIZED"]);

  const parsed = courseIdSchema.safeParse(req.params);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((err) => err.message);
    throw new ApiError(400, "Validation Error", errors);
  }
  const { courseId } = parsed.data;

  const { rows: progress } = await query(
    `SELECT COUNT(l.id) AS total, COUNT(p.id) FILTER (WHERE p.completed) AS completed
    FROM lessons l
    LEFT JOIN lesson_progress p
      ON p.lesson = l.id
    AND p.user_id = $1
    WHERE l.course = $2`,
    [id, courseId],
  );

  if (!progress[0]) {
    throw new ApiError(404, "Progress summary not found", ["NOT_FOUND"]);
  }

  return res
    .status(200)
    .json(new ApiResponse(200, progress[0], "Progress found successfully"));
});

const markLessonComplete = asyncHandler(async (req: Request, res: Response) => {
  const id = req.user?.id;
  if (!id) throw new ApiError(400, "Unauthorized request", ["UNAUTHORIZED"]);

  const parsed = lessonIdSchema
    .extend(courseIdSchema.shape)
    .safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((err) => err.message);
    throw new ApiError(400, "Validation Error", errors);
  }
  const { lessonId, courseId } = parsed.data;

  const { rows: progress } = await query(
    `INSERT INTO lesson_progress (
      user_id,
      course,
      lesson,
      completed,
      completed_at
    )
    VALUES ($1, $2, $3, true, NOW())
    ON CONFLICT (user_id, lesson)
    DO UPDATE SET
      completed = true,
      completed_at = NOW()
    WHERE lesson_progress.completed = false
    RETURNING *`,
    [id, courseId, lessonId],
  );

  if (!progress[0]) {
    throw new ApiError(500, "Lesson already marked as complete", [
      "ACTION_FAILED",
    ]);
  }

  return res
    .status(200)
    .json(new ApiResponse(200, progress[0], "Lesson marked as complete"));
});

const markLessonIncomplete = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.user?.id;
    if (!id) throw new ApiError(400, "Unauthorized request", ["UNAUTHORIZED"]);

    const parsed = courseIdSchema
      .extend(lessonIdSchema.shape)
      .safeParse(req.body);

    if (!parsed.success) {
      const errors = parsed.error.issues.map((err) => err.message);
      throw new ApiError(400, "Validation error", errors);
    }

    const { lessonId, courseId } = parsed.data;

    const { rows: progress } = await query(
      `INSERT INTO lesson_progress (
        user_id,
        course,
        lesson,
        completed,
        completed_at
      )
      VALUES ($1, $2, $3, false, NULL)
      ON CONFLICT (user_id, lesson)
      DO UPDATE SET
        completed = false,
        completed_at = NULL
      WHERE lesson_progress.completed = true
      RETURNING *`,
      [id, courseId, lessonId],
    );

    if (!progress[0]) {
      throw new ApiError(500, "Lesson already marked as incomplete", [
        "ALREADY_SATISFIED",
      ]);
    }

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          progress[0],
          "Lesson progress fetched successfully",
        ),
      );
  },
);

export {
  getProgress,
  getProgressSummary,
  markLessonComplete,
  markLessonIncomplete,
};
