export const configLoader = () => {
  return {
    APP_NAME: process.env.APP_NAME || 'Mini OMS',
    PORT: Number(process.env.PORT || 3000),
    NODE_ENV: process.env.NODE_ENV || 'development',
    DEFAULT_LANGUAGE: process.env.DEFAULT_LANGUAGE || 'es',
    POSTGRES_DATABASE: {
      HOST: process.env.POSTGRES_HOST || 'localhost',
      PORT: Number(process.env.POSTGRES_PORT || 5432),
      USER: process.env.POSTGRES_USER || 'postgres',
      PASSWORD: process.env.POSTGRES_PASSWORD || 'postgres',
      NAME: process.env.POSTGRES_DB || 'mini_oms',
      SSL: process.env.POSTGRES_SSL === 'true',
    },
    AUTH: {
      USER_ID: process.env.AUTH_USER_ID || 'seed-user-1',
      USERNAME: process.env.AUTH_USERNAME || 'admin',
      PASSWORD: process.env.AUTH_PASSWORD || 'admin123',
    },
    JWT: {
      SECRET: process.env.JWT_SECRET || 'change-me-in-prod',
      EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1h',
    },
  };
};
