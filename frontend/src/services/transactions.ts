import api from "./api";

export const getInstructorTransacations = async () => {
  const { data } = await api.get("/transactions/instructor");
  return data?.data;
};

export const requestPayout = async (amount: string | number) => {
  const { data } = await api.post("/transactions/payout", { amount });
  return data?.data;
};

export const getPayouts = async () => {
  const { data } = await api.get("/transactions/payouts");
  return data?.data;
};
