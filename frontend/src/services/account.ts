import api from "./api";

export const getAccount = async () => {
  const { data } = await api.get("/account");
  return data?.data;
};

export const saveAccount = async (account: {
  name: string;
  accountNumber: number | string;
  bankName?: string;
  ifscCode: string;
}) => {
  const { data } = await api.post("/account", account);
  return data?.data;
};

export const updateAccount = async (account: {
  name?: string;
  accountNumber?: number | string;
  bankName?: string;
  ifscCode?: string;
}) => {
  const { data } = await api.put("/account", account);
  return data?.data;
};

export const deleteAccount = async () => {
  const { data } = await api.delete("/account");
  return data?.data;
};
