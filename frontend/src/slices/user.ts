import type { StateCreator } from "zustand";
import type { UserSlice } from "../types/user";

export const createUserSlice: StateCreator<UserSlice> = (set, get) => ({
  loading: false,
  user: {
    id: 0,
    role: "student",
    avatar: "",
    wallet: 0,
    skills: null,
    bio: null,
    created_at: "",
    name: "",
    email: "",
    login_type: "email",
    is_verified: false,
    is_banned: false,
    ban_reason: null,
    is_deleted: false,
    cover: null,
  },
  instructor: {
    id: 0,
    avatar: "",
    courses: 0,
    bio: "",
    name: "",
    skills: [],
    students: 0,
  },
  instructors: [],
  setInstructor: (instructor) => set({ instructor }),
  setInstructors: (instructors) => set({ instructors }),
  login: (user) => {
    set({ user });
  },
  logOut: () => {
    set({
      user: {
        id: 0,
        role: "student",
        avatar: "",
        wallet: 0,
        skills: null,
        bio: null,
        created_at: "",
        name: "",
        email: "",
        login_type: "email",
        is_verified: false,
        is_banned: false,
        ban_reason: null,
        is_deleted: false,
      },
    });
  },
  setUser: (user) => {
    set({ user });
  },
  becomeInstructor: () => {
    const { user } = get();
    set({ user: { ...user, role: "instructor" } });
  },
  setEmail: (email) => set(({ user }) => ({ user: { ...user, email } })),
  setAvatar: (avatar) => set(({ user }) => ({ user: { ...user, avatar } })),
  setDetails: ({ name, bio, skills }) =>
    set(({ user }) => ({ user: { ...user, name, skills, bio } })),
});
