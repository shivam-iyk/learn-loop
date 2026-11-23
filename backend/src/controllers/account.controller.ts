import { Request, Response } from "express";
import { query } from "../db";
import { saveBankAccountSchema } from "../schemas/account.schema";
import ApiError from "../utils/ApiError";
import asyncHandler from "../utils/AsyncHandler";
import { decrypt, encrypt } from "../utils/encryption";
import ApiResponse from "../utils/ApiResponse";

const saveBankAccount = asyncHandler(async (req: Request, res: Response) => {
  const id = req.user?.id;
  if (!id) throw new ApiError(401, "Unauthorized request", ["UNAUTHORIZED"]);

  const parsed = saveBankAccountSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((err) => err.message);
    throw new ApiError(400, "Validation Error", errors);
  }
  const { name, accountNumber, ifscCode, bankName } = parsed.data;

  const { rows: accountExists } = await query(
    "SELECT * FROM bank_accounts WHERE user_id = $1",
    [id],
  );
  if (accountExists[0]) {
    throw new ApiError(400, "Account already exists");
  }

  const encryptedAccountNumber = encrypt(String(accountNumber));

  const { rows: account } = await query(
    "INSERT INTO bank_accounts(account_number, ifsc_code, name, bank_name, user_id) VALUES($1, $2, $3, $4, $5) RETURNING *",
    [encryptedAccountNumber, ifscCode, name, bankName, id],
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        ...account[0],
        account_number: accountNumber.toString().slice(-4),
      },
      "User registered successfully",
    ),
  );
});

const getBankAccount = asyncHandler(async (req: Request, res: Response) => {
  const id = req.user?.id;
  if (!id) throw new ApiError(401, "Unauthorized request", ["UNAUTHORIZED"]);

  const { rows: account } = await query(
    "SELECT * FROM bank_accounts WHERE user_id = $1",
    [id],
  );
  if (!account[0]) {
    throw new ApiError(404, "Bank account not found", ["NOT_FOUND"]);
  }

  const accountNumber = decrypt(account[0]?.account_number);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        ...account[0],
        account_number: accountNumber.slice(-4),
      },
      "Bank account found",
    ),
  );
});

const updateBankAccount = asyncHandler(
  asyncHandler(async (req: Request, res: Response) => {
    const id = req.user?.id;
    if (!id) throw new ApiError(401, "Unauthorized request", ["UNAUTHORIZED"]);

    const updateBankAccountSchema = saveBankAccountSchema
      .partial()
      .refine(
        (data) => Object.values(data).some((value) => value !== undefined),
        {
          message: "At least one field must be provided",
        },
      );

    const parsed = updateBankAccountSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((err) => err.message);
      throw new ApiError(400, "Validation Error", errors);
    }

    const { name, bankName, accountNumber, ifscCode } = parsed.data;

    const { rows: accountExists } = await query(
      `SELECT * FROM bank_accounts WHERE user_id = $1`,
      [id],
    );
    if (!accountExists[0]) {
      throw new ApiError(404, "Account does not exists");
    }

    const encryptedAccountNumber = encrypt(String(accountNumber));

    const { rows: account } = await query(
      `UPDATE bank_accounts
        SET name = COALESCE($1::text, name),
            account_number = COALESCE($2::text, account_number),
            ifsc_code = COALESCE($3::text, ifsc_code),
            bank_name = COALESCE($4::text, bank_name)
        WHERE user_id = $5
        RETURNING *`,
      [name, encryptedAccountNumber, ifscCode, bankName, id],
    );

    return res.status(200).json(
      new ApiResponse(200, {
        ...account[0],
        account_number: accountNumber
          ? accountNumber.toString().slice(-4)
          : null,
      }),
    );
  }),
);

const deleteBankAccount = asyncHandler(async (req: Request, res: Response) => {
  const id = req.user?.id;
  if (!id) throw new ApiError(401, "Unauthorized request", ["UNAUTHORIZED"]);

  const { rows: account } = await query(
    `DELETE FROM bank_accounts WHERE user_id = $1 RETURNING *`,
    [id],
  );

  if (!account[0]) {
    throw new ApiError(404, "Account not found", ["NOT_FOUND"]);
  }

  const accountNumber = decrypt(account[0]?.account_number);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        ...account[0],
        account_number: accountNumber.slice(-4),
      },
      "Account deleted successfully",
    ),
  );
});

export {
  saveBankAccount,
  getBankAccount,
  updateBankAccount,
  deleteBankAccount,
};
