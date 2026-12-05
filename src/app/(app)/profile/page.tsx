"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { TextField } from "@/components/TextField";
import { useAuth } from "@/lib/auth";
import { themeAt, themeStyle } from "@/lib/palette";
import { useToast } from "@/lib/toast";

export default function ProfilePage() {
  const { user, updateProfile, uploadAvatar, logout } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [email, setEmail] = useState(user?.email ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!user) {
    return null;
  }

  const identityTheme = themeAt(0);
  const memberSince = new Date(user.created_at).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextEmail = email.trim();
    const nextUsername = username.trim();

    if (!nextEmail.includes("@")) {
      setFormError("Enter a valid email address.");
      return;
    }

    if (!nextUsername) {
      setFormError("Username cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      await updateProfile(nextEmail, nextUsername);
      toast("Profile updated.", "success");
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (file.type && !allowed.includes(file.type)) {
      toast("Choose a JPG, PNG or WebP image.", "error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast("That image is larger than 5 MB.", "error");
      return;
    }

    setUploading(true);
    try {
      await uploadAvatar(file);
      toast("Photo updated.", "success");
    } catch (cause) {
      toast(cause instanceof Error ? cause.message : "Could not upload the photo.", "error");
    } finally {
      setUploading(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      toast("Signed out. See you soon.");
      router.replace("/login");
    } catch {
      toast("Could not sign out. Please try again.", "error");
      setLoggingOut(false);
    }
  }

  return (
    <div className="page profile-page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Profile</span>
          <h1>Make it yours.</h1>
          <p className="page-sub">A few details, then back to the good part.</p>
        </div>
      </header>

      <div className="profile-grid">
        <section className="profile-identity" style={themeStyle(identityTheme)}>
          <div className="profile-avatar-wrap">
            <Avatar name={user.username} src={user.avatar_url} size={112} />
            <button
              type="button"
              className="avatar-edit"
              onClick={() => fileRef.current?.click()}
              aria-label="Change profile photo"
              title="Change photo"
              disabled={uploading}
            >
              {uploading ? <span className="spinner spinner-dark" /> : <Icon name="upload" size={17} />}
            </button>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="visually-hidden"
            aria-label="Upload profile photo"
            onChange={handleFile}
            tabIndex={-1}
          />

          <h2>{user.username}</h2>
          <p className="profile-email">{user.email}</p>

          <div className="profile-meta">
            <div>
              <span className="eyebrow">Member since</span>
              <strong>{memberSince}</strong>
            </div>
            <div>
              <span className="eyebrow">Photo</span>
              <strong>{user.avatar_url ? "Uploaded" : "Initials"}</strong>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-dark btn-block"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <span className="spinner" aria-hidden="true" /> : <Icon name="upload" size={17} />}
            {uploading ? "Uploading" : "Change photo"}
          </button>
          <p className="profile-hint">JPG, PNG or WebP. Max 5 MB.</p>
        </section>

        <div className="profile-main">
          <section className="panel">
            <div className="panel-head">
              <span className="eyebrow">Account</span>
              <h2>Your details</h2>
            </div>

            <form className="profile-form" onSubmit={handleSubmit}>
              <TextField
                label="Email"
                icon="mail"
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />

              <TextField
                label="Username"
                icon="at"
                type="text"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                maxLength={50}
                required
                hint="Up to 50 characters. This is how you show up in the app."
              />

              {formError ? (
                <p className="form-error" role="alert">
                  {formError}
                </p>
              ) : null}

              <div className="profile-form-actions">
                <button type="submit" className="btn btn-dark" disabled={saving}>
                  {saving ? <span className="spinner" aria-hidden="true" /> : <Icon name="check" size={17} />}
                  {saving ? "Saving" : "Save changes"}
                </button>
              </div>
            </form>
          </section>

          <section className="panel panel-dark profile-session">
            <div>
              <span className="eyebrow eyebrow-light">Session</span>
              <h2>Leaving already?</h2>
              <p>You can sign back in anytime. Your tasks will be waiting right here.</p>
            </div>
            <button
              type="button"
              className="btn btn-light"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? <span className="spinner spinner-dark" aria-hidden="true" /> : <Icon name="logout" size={17} />}
              {loggingOut ? "Signing out" : "Sign out"}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
