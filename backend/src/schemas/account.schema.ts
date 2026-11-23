import z from "zod";

export const saveBankAccountSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters long")
    .max(255, "Name must be at most 255 charcters long"),
  bankName: z
    .string()
    .min(2, "Bank Name must be at least 2 characters long")
    .max(255, "Name must be at most 255 charcters long"),
  accountNumber: z.coerce
    .number()
    .min(10_000_000, "Account number must be at least 9 digits long")
    .max(
      9_999_999_999_999_999,
      "Account number must be at most 255 digits long",
    ),
  ifscCode: z
    .string()
    .min(2, "IFSC must be at least 2 characters long")
    .max(255, "IFSC must be at most 255 characters long"),
});
