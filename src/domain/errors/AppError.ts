export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 500, code: string = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class QuotaExceededError extends AppError {
  constructor(message: string = 'Quota exceeded') {
    super(message, 403, 'QUOTA_EXCEEDED');
  }
}

export class NoActiveSubscriptionError extends AppError {
  constructor(message: string = 'No active subscription found') {
    super(message, 403, 'NO_ACTIVE_SUBSCRIPTION');
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

export class ValidationError extends AppError {
  constructor(message: string = 'Validation failed') {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

