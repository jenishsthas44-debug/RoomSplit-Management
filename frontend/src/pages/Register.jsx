import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { validateRegister } from "../utils/validators";
import { useAuth } from "../context/useAuth";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "roommate",
    profilePicture: null,
    termsAccepted: false,
  });
  const [previewUrl, setPreviewUrl] = useState(null);
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleChange(e) {
    const { name, type, checked, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
      ...(name === "role" ? { profilePicture: undefined } : {}),
    }));
    setStatusMessage(null);
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0] || null;
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
    setForm((prev) => ({ ...prev, profilePicture: file }));
    setErrors((prev) => ({ ...prev, profilePicture: undefined }));
    setStatusMessage(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validateRegister(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatusMessage({
        type: "error",
        text: "Please fix the highlighted fields before creating your account.",
      });
      return;
    }

    const body = new FormData();
    body.append("full_name", form.fullName.trim());
    body.append("email", form.email.trim().toLowerCase());
    body.append("password", form.password);
    body.append("confirm_password", form.confirmPassword);
    body.append("role", form.role);
    if (form.profilePicture) {
      body.append("profile_picture", form.profilePicture);
    }

    setSubmitting(true);
    try {
      const data = await register(body);
      setStatusMessage({
        type: "success",
        text: `Account created for ${data.user.full_name}. Redirecting to login...`,
      });
      redirectTimerRef.current = setTimeout(() => {
        navigate("/login", {
          state: {
            registeredMessage: `Account created for ${data.user.full_name}. Please log in.`,
          },
        });
      }, 1000);
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err.message,
      });
    } finally {
      setSubmitting(false);
    }
  }

  const isAdminRole = form.role === "admin";

  return (
    <AuthCard
      title="Create account"
      subtitle="Set up your RoomSplit profile to create or join a shared flat."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand-700 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert type={statusMessage?.type}>{statusMessage?.text}</Alert>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="fullName"
            name="fullName"
            label="Full name"
            placeholder="Unish Gautam"
            autoComplete="name"
            value={form.fullName}
            onChange={handleChange}
            error={errors.fullName}
          />

          <Select
            id="role"
            name="role"
            label="Account role"
            value={form.role}
            onChange={handleChange}
          >
            <option value="roommate">User / Roommate (Photo required)</option>
            <option value="admin">Admin (Photo optional)</option>
          </Select>
        </div>

        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="unish@roomsplit.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordInput
            id="password"
            name="password"
            label="Password"
            placeholder="8+ chars with letter & number"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
          />
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm password"
            placeholder="Re-enter password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />
        </div>

        <div className="rounded-xl border border-stone-200 bg-canvas p-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="profilePicture"
              className="text-sm font-medium text-stone-800"
            >
              Profile picture
            </label>
            <span
              className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                isAdminRole
                  ? "bg-stone-200 text-stone-700"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {isAdminRole ? "Optional for Admin" : "Mandatory for Users"}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Selected profile preview"
                className="h-14 w-14 rounded-full border border-stone-300 object-cover"
              />
            )}
            <input
              id="profilePicture"
              name="profilePicture"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="block w-full flex-1 text-xs text-stone-600 file:mr-3 file:rounded-lg file:border file:border-stone-300 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:text-stone-800 hover:file:bg-stone-100"
            />
          </div>
          <p className="mt-2 text-xs text-stone-500">
            JPG, PNG, or WebP up to 5 MB.
          </p>
          {errors.profilePicture && (
            <p className="mt-1 text-xs text-red-600">{errors.profilePicture}</p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label className="flex items-start gap-2.5 text-xs text-stone-600">
            <input
              type="checkbox"
              name="termsAccepted"
              checked={form.termsAccepted}
              onChange={handleChange}
              className="mt-0.5 h-4 w-4 accent-brand-600"
            />
            <span>
              I agree to the{" "}
              <Link
                to="/terms"
                className="font-semibold text-brand-700 hover:underline"
              >
                Terms and Conditions
              </Link>{" "}
              of RoomSplit.
            </span>
          </label>
          {errors.termsAccepted && (
            <p className="text-xs text-red-600">{errors.termsAccepted}</p>
          )}
        </div>

        <Button type="submit" disabled={submitting} className="mt-1 w-full">
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
