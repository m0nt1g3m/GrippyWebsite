import { ApiError } from "./api";

export type AuthFieldErrors = {
  email?: string;
  username?: string;
  password?: string;
  confirmPassword?: string;
};

export type AuthError = {
  message: string | null;
  fields: AuthFieldErrors;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+$/;

export function validateEmail(email: string): string | undefined {
  const value = email.trim();
  if (!value) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(value)) return "Use a valid email address, like you@example.com.";
  return undefined;
}

export function validateUsername(username: string): string | undefined {
  const value = username.trim();
  if (!value) return "Pick a username.";
  if (value.length > 50) return "Keep your username to 50 characters or fewer.";
  return undefined;
}

export function validatePassword(password: string, mode: "signin" | "signup"): string | undefined {
  if (!password) return mode === "signup" ? "Choose a password." : "Enter your password.";
  if (mode === "signup" && password.length < 6) return "Use at least 6 characters.";
  return undefined;
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): string | undefined {
  if (!confirmation) return "Repeat your password.";
  if (password !== confirmation) return "Those passwords don't match.";
  return undefined;
}

/**
 * Turns backend errors into copy a person can act on. The backend sends plain
 * strings such as "invalid email or password" and "username already exists";
 * those are mapped to the relevant field instead of being dumped in a banner.
 */
export function authErrorFrom(cause: unknown, mode: "signin" | "signup"): AuthError {
  if (cause instanceof ApiError) {
    const detail = cause.message.toLowerCase();

    if (cause.status === 401) {
      return mode === "signin"
        ? { message: "That email and password don't match. Try again.", fields: {} }
        : { message: "We couldn't sign you in. Please try again.", fields: {} };
    }

    if (cause.status === 409) {
      if (mode === "signup" && detail.includes("username")) {
        return {
          message: null,
          fields: { username: "That username is already taken. Try another one." },
        };
      }
      if (mode === "signup") {
        return {
          message: null,
          fields: { email: "An account with this email already exists. Sign in instead." },
        };
      }
      return {
        message: "You're already signed in on this device. Reload the page to continue.",
        fields: {},
      };
    }

    if (cause.status === 400) {
      if (detail.includes("password")) {
        return { message: null, fields: { password: "Use at least 6 characters." } };
      }
      if (detail.includes("username")) {
        return {
          message: null,
          fields: {
            username: detail.includes("long")
              ? "Keep your username to 50 characters or fewer."
              : "Pick a username.",
          },
        };
      }
      if (detail.includes("email")) {
        return { message: null, fields: { email: "Use a valid email address." } };
      }
      return { message: "Check your details and try again.", fields: {} };
    }

    if (cause.status >= 500) {
      return {
        message: "Something went wrong on our side. Please try again in a moment.",
        fields: {},
      };
    }

    return {
      message: cause.message || "Something went wrong. Please try again.",
      fields: {},
    };
  }

  if (cause instanceof TypeError) {
    return {
      message: "Can't reach the server right now. Check your connection and try again.",
      fields: {},
    };
  }

  return { message: "Something went wrong. Please try again.", fields: {} };
}
