export type AuthValues = { email: string; password: string };
export type RegisterValues = AuthValues & { full_name: string; phone_number?: string; confirm_password: string };
export type FieldErrors = Record<string, string>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;

export function validateLogin(values: AuthValues): FieldErrors {
  const errors: FieldErrors = {};
  if (!EMAIL.test(values.email)) errors.email = "Enter a valid email address.";
  if (!values.password) errors.password = "Enter your password.";
  return errors;
}

export function validateRegistration(values: RegisterValues): FieldErrors {
  const errors: FieldErrors = {};
  if (values.full_name.trim().length < 2) errors.full_name = "Enter your full name.";
  if (!EMAIL.test(values.email)) errors.email = "Enter a valid email address.";
  if (!PASSWORD.test(values.password)) errors.password = "Use at least 6 characters with a letter and a number.";
  if (values.confirm_password !== values.password) errors.confirm_password = "Passwords do not match.";
  return errors;
}
