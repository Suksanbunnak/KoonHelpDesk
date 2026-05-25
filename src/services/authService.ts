import type { User } from "../models/user";

const STORAGE_KEY = "koonhelpdesk_user";
const TOKEN_KEY = "koonhelpdesk_token";

// =========================
// LOGIN
// =========================
/**
 * login ผ่าน API จริง
 */
export const login = async (
  username: string,
  password: string
): Promise<User | null> => {

  try {

    /**
     * ยิง API ไป backend โดยดึง IP/Hostname อัตโนมัติจากเบราว์เซอร์
     */
    const host = window.location.hostname;
    const res = await fetch(
      `http://${host}:3000/api/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      }
    );

    /**
     * debug response
     */
    console.log("STATUS =", res.status);

    /**
     * แปลง JSON
     */
    const data = await res.json();

    console.log("DATA =", data);

    /**
     * login fail
     */
    if (!res.ok) {

      console.log(
        "LOGIN FAILED"
      );

      return null;
    }

    /**
     * เก็บ token
     */
    localStorage.setItem(
      TOKEN_KEY,
      data.token
    );

    /**
     * เก็บ user
     */
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(data.user)
    );

    /**
     * return user
     */
    return data.user;

  } catch (error) {

    console.error(
      "Login Error:",
      error
    );

    return null;
  }
};

// =========================
// GET CURRENT USER
// =========================
export const getCurrentUser = (): User | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored) {
      return JSON.parse(stored) as User;
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }

  return null;
};

// =========================
// GET TOKEN
// =========================
export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

// =========================
// LOGOUT
// =========================
export const logout = (): void => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(TOKEN_KEY);
};