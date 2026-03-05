//! Always include at least English and Spanish messages
// Full error objects for each error type grouped by category
export const errors = {
  general: {
    badRequest: {
      name: 'BadRequestError',
      code: 'BAD_REQUEST',
      message: {
        en: 'Bad Request',
        es: 'Solicitud incorrecta',
      },
      status: 400,
    },
    unauthorized: {
      name: 'UnauthorizedError',
      code: 'UNAUTHORIZED',
      message: {
        en: 'Unauthorized',
        es: 'No autorizado',
      },
      status: 401,
    },
    forbidden: {
      name: 'ForbiddenError',
      code: 'FORBIDDEN',
      message: {
        en: 'Forbidden',
        es: 'Prohibido',
      },
      status: 403,
    },
    notFound: {
      name: 'NotFoundError',
      code: 'NOT_FOUND',
      message: {
        en: 'Not Found',
        es: 'No encontrado',
      },
      status: 404,
    },
    conflict: {
      name: 'ConflictError',
      code: 'CONFLICT',
      message: {
        en: 'Conflict',
        es: 'Conflicto',
      },
      status: 409,
    },
    internalServerError: {
      name: 'InternalServerError',
      code: 'INTERNAL_SERVER_ERROR',
      message: {
        en: 'Internal Server Error',
        es: 'Error interno del servidor',
      },
      status: 500,
    },
    serviceUnavailable: {
      name: 'ServiceUnavailableError',
      code: 'SERVICE_UNAVAILABLE',
      message: {
        en: 'Service Unavailable',
        es: 'Servicio no disponible',
      },
      status: 503,
    },
  },
  auth: {
    invalidToken: {
      name: 'UnauthorizedError',
      code: 'INVALID_TOKEN',
      message: {
        en: 'Invalid token',
        es: 'Token invalido',
      },
      status: 401,
    },
  },
  user: {
    notFound: {
      name: 'NotFoundError',
      code: 'USER_NOT_FOUND',
      message: {
        en: 'User not found',
        es: 'Usuario no encontrado',
      },
      status: 404,
    },
    usernameAlreadyExists: {
      name: 'ConflictError',
      code: 'USERNAME_ALREADY_EXISTS',
      message: {
        en: 'Username already exists',
        es: 'Nombre de usuario ya existe',
      },
      status: 409,
    },
    emailAlreadyExists: {
      name: 'ConflictError',
      code: 'EMAIL_ALREADY_EXISTS',
      message: {
        en: 'Email already exists',
        es: 'Correo electronico ya existe',
      },
      status: 409,
    },
    invalidCredentials: {
      name: 'UnauthorizedError',
      code: 'INVALID_CREDENTIALS',
      message: {
        en: 'Invalid credentials',
        es: 'Credenciales invalidas',
      },
      status: 401,
    },
  },
  date: {
    invalidDate: {
      name: 'BadRequestError',
      code: 'INVALID_DATE',
      message: {
        en: 'Invalid date',
        es: 'Fecha invalida',
      },
      status: 400,
    },
  },
};

// Individual error messages for specific cases
// This is useful for cases where you want to provide a more specific error message
export const errorMessages = {
  invalidUsername: {
    en: 'Invalid username',
    es: 'Nombre de usuario no valido',
  },
};

export const validationMessages = {
  isEmail: {
    en: 'Invalid email format',
    es: 'Formato de correo electronico no valido',
  },
};
