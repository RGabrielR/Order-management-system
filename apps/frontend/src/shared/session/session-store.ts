const TOKEN_KEY = "oms_access_token";

let inMemoryToken: string | null = null;

export const sessionStore = {
  getToken() {
    if (inMemoryToken) {
      return inMemoryToken;
    }
    if (typeof window === "undefined") {
      return null;
    }
    const token = sessionStorage.getItem(TOKEN_KEY);
    inMemoryToken = token;
    return token;
  },
  setToken(token: string) {
    inMemoryToken = token;
    if (typeof window !== "undefined") {
      sessionStorage.setItem(TOKEN_KEY, token);
    }
  },
  clear() {
    inMemoryToken = null;
    if (typeof window !== "undefined") {
      sessionStorage.removeItem(TOKEN_KEY);
    }
  },
};

