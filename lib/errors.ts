export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainError";
  }
}

export function getSafeErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof DomainError) {
    return err.message;
  }
  return fallback;
}
