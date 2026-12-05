"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AuthShell } from "@/components/AuthShell";
import { Icon } from "@/components/Icon";
import { TextField } from "@/components/TextField";
import { useAuth } from "@/lib/auth";
import {
  authErrorFrom,
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validateUsername,
  type AuthFieldErrors,
} from "@/lib/auth-validation";
import { useToast } from "@/lib/toast";

export default function RegisterPage() {
  const { signUp } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const usernameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function clearError(field: keyof AuthFieldErrors) {
    setFieldErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current,
    );
    setError(null);
  }

  function handlePasswordKey(event: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState("CapsLock"));
  }

  function focusFirstError(fields: AuthFieldErrors) {
    if (fields.username) {
      usernameRef.current?.focus();
    } else if (fields.email) {
      emailRef.current?.focus();
    } else if (fields.password) {
      passwordRef.current?.focus();
    } else if (fields.confirmPassword) {
      confirmRef.current?.focus();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: AuthFieldErrors = {
      username: validateUsername(username),
      email: validateEmail(email),
      password: validatePassword(password, "signup"),
      confirmPassword: validatePasswordConfirmation(password, confirmPassword),
    };

    setFieldErrors(nextErrors);
    setError(null);

    if (nextErrors.username || nextErrors.email || nextErrors.password || nextErrors.confirmPassword) {
      focusFirstError(nextErrors);
      return;
    }

    setSubmitting(true);

    try {
      await signUp(email.trim(), username.trim(), password);
      toast("Your account is ready. Welcome to grippy.", "success");
      router.replace("/");
    } catch (cause) {
      const mapped = authErrorFrom(cause, "signup");
      setFieldErrors(mapped.fields);
      setError(mapped.message);
      focusFirstError(mapped.fields);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Start fresh"
      title={
        <>
          A calmer
          <br />
          kind of list.
        </>
      }
      subtitle="Create an account and give your day a little more breathing room."
      footer={
        <p>
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <TextField
          label="Username"
          icon="at"
          type="text"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="yourname"
          value={username}
          onChange={(event) => {
            setUsername(event.target.value);
            clearError("username");
          }}
          error={fieldErrors.username}
          maxLength={50}
          inputRef={usernameRef}
          autoFocus
          required
        />

        <TextField
          label="Email"
          icon="mail"
          type="email"
          name="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            clearError("email");
          }}
          error={fieldErrors.email}
          inputRef={emailRef}
          required
        />

        <TextField
          label="Password"
          icon="lock"
          type={showPassword ? "text" : "password"}
          name="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearError("password");
            if (confirmPassword) clearError("confirmPassword");
          }}
          onKeyDown={handlePasswordKey}
          onKeyUp={handlePasswordKey}
          error={fieldErrors.password}
          hint={
            capsLock
              ? "Caps Lock is on."
              : "At least 6 characters. Keep it easy to remember."
          }
          inputRef={passwordRef}
          minLength={6}
          required
          trailing={
            <button
              type="button"
              className="field-trailing"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              title={showPassword ? "Hide password" : "Show password"}
            >
              <Icon name={showPassword ? "eye-off" : "eye"} size={18} />
            </button>
          }
        />

        <TextField
          label="Confirm password"
          icon="lock"
          type={showConfirmPassword ? "text" : "password"}
          name="confirm_password"
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            clearError("confirmPassword");
          }}
          onKeyDown={handlePasswordKey}
          onKeyUp={handlePasswordKey}
          error={fieldErrors.confirmPassword}
          inputRef={confirmRef}
          required
          trailing={
            <button
              type="button"
              className="field-trailing"
              onClick={() => setShowConfirmPassword((current) => !current)}
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              aria-pressed={showConfirmPassword}
              title={showConfirmPassword ? "Hide password" : "Show password"}
            >
              <Icon name={showConfirmPassword ? "eye-off" : "eye"} size={18} />
            </button>
          }
        />

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="btn btn-dark btn-block btn-large"
          disabled={submitting}
          aria-busy={submitting}
        >
          {submitting ? <span className="spinner" aria-hidden="true" /> : <Icon name="arrow-right" size={18} />}
          {submitting ? "Creating account" : "Create account"}
        </button>

        <p className="auth-note">
          By continuing you agree to keep things kind and get things done.
        </p>
      </form>
    </AuthShell>
  );
}
