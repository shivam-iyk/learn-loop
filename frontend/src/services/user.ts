import api from "./api";

export const getUser = async () => {
  const { data } = await api.get("/users");
  return data?.data;
};

export const becomeInstructor = async () => {
  const { data } = await api.put("/become-instructor");
  return data?.data;
};

export const getInstructor = async (instructorId: string | number) => {
  const { data } = await api.get(`/instructors/${instructorId}`);
  return data?.data;
};

export const getPopularInstructors = async () => {
  const { data } = await api.get("/instructors/popular");
  return data?.data;
};

export const updateAvatar = async (formData: FormData) => {
  const { data } = await api.put("/users/update-avatar", formData);
  return data?.data;
};

export const removeAvatar = async () => {
  const { data } = await api.put("/users/remove-avatar");
  return data?.data;
};

export const updateDetails = async (body: {
  name?: string | null;
  bio?: string | null;
  skills?: string[] | null;
}) => {
  const { data } = await api.put("/users", body);
  return data?.data;
};

export const updateEmail = async (body: {
  code: number | string;
  email: string;
}) => {
  const { data } = await api.put("/users/update-email", body);
  return data?.data;
};

export const updatePassword = async (body: {
  currentPassword: string;
  newPassword: string;
}) => {
  const { data } = await api.put("/users/update-password", body);
  return data?.data;
};

export const deleteAccount = async () => {
  const { data } = await api.put("/users/delete-account");
  return data?.data;
};
