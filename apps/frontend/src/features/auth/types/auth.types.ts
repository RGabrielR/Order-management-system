export type AuthLoginPayload = {
  username: string;
  password: string;
};

export type LoginData = {
  accessToken: string;
  tokenType: string;
  expiresIn: string;
};

export type AuthUser = {
  id: string;
  username: string;
};

