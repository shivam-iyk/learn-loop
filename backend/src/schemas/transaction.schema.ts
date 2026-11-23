import z from "zod";

const requestPayoutSchema = z.object({
  amount: z.coerce
    .number()
    .nonnegative("Amount cannot be negative")
    .min(10, "Amount must be at least 10"),
});

export default requestPayoutSchema;
