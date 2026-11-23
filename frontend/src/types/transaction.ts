export interface Transaction {
  id: number;
  type: "payout" | "enrollment" | "refund";
  transaction_id: string;
  amount: number;
  status: "pending" | "success" | "failed";
  user_avatar: string;
  course_name: string;
  user_name: string;
  account: string;
  created_at: string;
}
