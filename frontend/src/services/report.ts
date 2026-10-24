import api from "./api";

export const createReport = async (formData: FormData) => {
  const { data } = await api.post("/reports", formData);
  return data?.data;
};

export const getReports = async () => {
  const { data } = await api.get("/reports/user");
  return data?.data;
};

export const updateStatus = async (
  reportId: string | number,
  status: "pending" | "resolved" | "rejected",
) => {
  const { data } = await api.put(`/reports/status/${reportId}`, { status });
  return data?.data;
};
export const addComment = async (
  reportId: string | number,
  comment: string,
) => {
  const { data } = await api.put(`/reports/user/${reportId}`, { comment });
  return data?.data;
};
