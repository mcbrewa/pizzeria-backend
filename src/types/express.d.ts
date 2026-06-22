declare global {
  namespace Express {
    interface Request {
      userId?: string;
      sessionId?: string;
      organisationId?: string;
      roles?: string[];
      permissions?: string[];
    }
  }
}

export {};
