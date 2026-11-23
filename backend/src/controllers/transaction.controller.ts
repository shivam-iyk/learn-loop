import { Request, Response } from "express";
import asyncHandler from "../utils/AsyncHandler";
import PaytmChecksum, { PaytmParams } from "paytmchecksum";
import ApiError from "../utils/ApiError";
import { query } from "../db";
import ApiResponse from "../utils/ApiResponse";
import PaytmConfig from "../config/paytm.config";
import {
  courseIdSchema,
  limitSchema,
  pageSchema,
} from "../schemas/param.schema";
import requestPayoutSchema from "../schemas/transaction.schema";
import { decrypt } from "../utils/encryption";

const getInstructorTransactions = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.user?.id;
    const role = req.user?.role;
    if (!id || role !== "instructor") {
      throw new ApiError(401, "Unauthorized request", ["UNAUTHORIZED"]);
    }

    const parsed = pageSchema.extend(limitSchema.shape).safeParse(req.query);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((item) => item.message);
      throw new ApiError(400, "Validation error", errors);
    }

    const { page, limit } = parsed.data;

    const { rows: transactions } = await query(
      `SELECT t.*, u.avatar AS user_avatar, u.name AS user_name, c.name AS course_name
      FROM transactions t
      JOIN users u ON u.id = t.user_id
      JOIN courses c ON c.id = t.course
      WHERE t.instructor = $1 AND t.type != 'payout'
      OFFSET ${(page - 1) * limit} ROWS
      LIMIT ${limit}`,
      [id],
    );

    return res
      .status(200)
      .json(new ApiResponse(200, transactions, "Transactions found"));
  },
);

const getPayouts = asyncHandler(async (req: Request, res: Response) => {
  const id = req.user?.id;
  const role = req.user?.role;
  if (!id || role !== "instructor") {
    throw new ApiError(401, "Unauthorized request", ["UNAUTHORIZED"]);
  }

  const { rows: payouts } = await query(
    `SELECT *
    FROM transactions
    WHERE instructor = $1 AND type = 'payout'`,
    [id],
  );

  return res.status(200).json(new ApiResponse(200, payouts, "Payouts found"));
});

const initiatePayment = asyncHandler(async (req: Request, res: Response) => {
  const id = req.user?.id;
  if (!id) throw new ApiError(401, "Unauthorized request", ["UNAUTHORIZED"]);

  const parsed = courseIdSchema.safeParse(req.params);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((err) => err.message);
    throw new ApiError(400, "Validation Error", errors);
  }
  const { courseId } = parsed.data;

  const { rows: course } = await query(
    "SELECT price, owner FROM courses WHERE id = $1",
    [courseId],
  );
  if (!course[0]) {
    throw new ApiError(404, "Course not found", ["NOT_FOUND"]);
  }

  if (course[0]?.price === 0) {
    throw new ApiError(400, "Payment not required", ["PAYMENT_NOT_REQUIRED"]);
  }

  const { rows: enrollment } = await query(
    "SELECT id FROM enrollments WHERE user_id = $1 AND course = $2",
    [id, courseId],
  );
  if (enrollment[0]) {
    throw new ApiError(400, "You are already enrolled to this course", [
      "ALREADY_ENROLLED",
    ]);
  }

  const paytmParams: PaytmParams = {
    head: {
      signature: "",
    },
    body: {
      requestType: "Payment",
      mid: PaytmConfig.mid!,
      websiteName: PaytmConfig.website,
      orderId: `ORDER_U${id}_C${courseId}`,
      txnAmount: {
        currency: "INR",
        value: course[0]?.price,
      },
      userInfo: {
        custId: `${id}`,
      },
    },
  };

  // const checksum = await PaytmChecksum.generateSignature(
  //   JSON.stringify(paytmParams.body),
  //   PaytmConfig.key!,
  // );

  // paytmParams.head.signature = checksum;

  const { rows: transaction } = await query(
    `INSERT INTO transactions(type, status, amount, transaction_id, instructor, course) 
    VALUES($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [
      "enrollment",
      "pending",
      course[0]?.price,
      paytmParams.body.orderId,
      course[0]?.owner,
      courseId,
    ],
  );

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { transaction: transaction[0], paytmParams },
        "Transaction initiated successfully",
      ),
    );
});

const verifyPayment = asyncHandler(async (req: Request, res: Response) => {
  const id = req.user?.id;
  if (!id) throw new ApiError(401, "Unautorized request");

  const { ORDERID, RESPMSG } = req.body;

  // const paytmCheckSum = req.body.CHECKSUMHASH;
  // delete req.body.CHECKSUMHASH;

  // const isSignatureValid = await PaytmChecksum.verifySignature(
  //   req.body,
  //   PaytmConfig.mid!,
  //   paytmCheckSum,
  // );
  // if (!isSignatureValid) {
  //   return res.redirect(
  //     400,
  //     `/callback?status=failed&orderId=${ORDERID}&message=${RESPMSG}`,
  //   );
  // }

  if (!ORDERID || !RESPMSG) {
    throw new ApiError(400, "Order Id and Response message is required", [
      "ORDER_ID_AND_RESPONSE_REQUIRED",
    ]);
  }

  if (RESPMSG !== "Txn Successful") {
    throw new ApiError(400, "Transaction failed to verify", [RESPMSG]);
  }

  await query("BEGIN");

  const { rows: transaction } = await query(
    "UPDATE transactions SET status = 'success' WHERE transaction_id = $1 RETURNING course, instructor, amount",
    [ORDERID],
  );

  await query("UPDATE users SET wallet = wallet + $1 WHERE id = $2", [
    transaction[0]?.amount,
    transaction[0]?.instructor,
  ]);

  await query(
    "UPDATE courses SET students_enrolled = students_enrolled + 1 WHERE id = $1",
    [transaction[0]?.course],
  );

  const { rows: enrollment } = await query(
    "INSERT INTO enrollments (course, user_id) VALUES ($1, $2) RETURNING *",
    [transaction[0]?.course, id],
  );
  if (!enrollment[0]) {
    await query("ROLLBACK");
    throw new ApiError(500, "Failed to verify payment", [
      "ENROLLMENT_NOT_CREATED",
    ]);
  }

  await query("COMMIT");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        transaction,
        enrollment,
      },
      "Transaction verified successfully",
    ),
  );
});

const requestPayout = asyncHandler(async (req: Request, res: Response) => {
  const id = req.user?.id;
  const role = req.user?.role;
  if (!id || role !== "instructor") {
    throw new ApiError(401, "Unauthorized request", ["UNAUTHORIZED"]);
  }

  const parsed = requestPayoutSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((err) => err.message);
    throw new ApiError(400, "Validation Error", errors);
  }
  const { amount } = parsed.data;

  const { rows: user } = await query(`SELECT wallet FROM users WHERE id = $1`, [
    id,
  ]);

  const wallet = user[0]?.wallet || 0;
  if (amount > wallet) {
    throw new ApiError(400, "Amount cannot be more than wallet", [
      "INSUFFICIENT_WALLET_BALANCE",
    ]);
  }

  const { rows: account } = await query(
    `SELECT account_number
    FROM bank_accounts
    WHERE user_id = $1`,
    [id],
  );

  if (!account[0]?.account_number) {
    throw new ApiError(400, "Bank account not linked", ["ACCOUNT_NOT_LINKED"]);
  }

  const updatedWalletBalance = wallet - amount;

  await query("BEGIN");

  await query(
    `UPDATE users 
    SET wallet = $1
    WHERE id = $2`,
    [updatedWalletBalance, id],
  );

  const { rows: payout } = await query(
    `INSERT INTO transactions(type, status, amount, transaction_id, instructor, account) 
    VALUES($1, $2, $3, $4, $5, $6) 
    RETURNING *`,
    [
      "payout",
      "success",
      amount,
      `PO_A${id}_${Date.now()}`,
      id,
      account[0]?.account_number,
    ],
  );

  await query("COMMIT");

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { payout: payout[0], wallet: updatedWalletBalance },
        "Payout requested successfully",
      ),
    );
});

export {
  getInstructorTransactions,
  getPayouts,
  initiatePayment,
  verifyPayment,
  requestPayout,
};
