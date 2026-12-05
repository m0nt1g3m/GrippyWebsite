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
  type AuthFieldErrors,
} from "@/lib/auth-validation";
import { useToast } from "@/lib/toast";

export default function LoginPage() {
  const { signIn } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password, "signin");
    setFieldErrors({ email: emailError, password: passwordError });
    setError(null);

    if (emailError) {
      emailRef.current?.focus();
      return;
    }

    if (passwordError) {
      passwordRef.current?.focus();
      return;
    }

    setSubmitting(true);

    try {
      await signIn(email.trim(), password);
      toast("Welcome back. Let's make today count.", "success");
      router.replace("/");
    } catch (cause) {
      const mapped = authErrorFrom(cause, "signin");
      setFieldErrors(mapped.fields);
      setError(mapped.message);

      if (mapped.fields.email) {
        emailRef.current?.focus();
      } else if (mapped.fields.password) {
        passwordRef.current?.focus();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title={
        <>
          Good to see
          <br />
          you again.
        </>
      }
      subtitle="Sign in to pick up exactly where you left off."
      footer={
        <p>
          New here? <Link href="/register">Create an account</Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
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
          autoFocus
          required
        />

        <TextField
          label="Password"
          icon="lock"
          type={showPassword ? "text" : "password"}
          name="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearError("password");
          }}
          onKeyDown={handlePasswordKey}
          onKeyUp={handlePasswordKey}
          error={fieldErrors.password}
          hint={capsLock ? "Caps Lock is on." : undefined}
          inputRef={passwordRef}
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
          {submitting ? "Signing in" : "Sign in"}
        </button>

        <p className="auth-note">Your session stays on this device. Sign out anytime.</p>
      </form>
    </AuthShell>
  );
}
