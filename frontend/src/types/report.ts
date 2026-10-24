export interface Report {
  id: number;
  issue: string;
  problem: string;
  user_id: number;
  status: "pending" | "resolved" | "rejected";
  comments: string | null;
  image: string | null;
  created_at: string;
}
