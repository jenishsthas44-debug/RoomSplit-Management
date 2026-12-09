import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { validateLogin } from "../utils/validators";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setStatusMessage(null);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatusMessage({
        type: "error",
        text: "Email or password is invalid. Please check your details.",
      });
      return;
    }
    setStatusMessage({
      type: "success",
      text: `Ready to sign in as ${form.email.trim().toLowerCase()}.`,
    });
  }

  return (
    <AuthCard
      title="Log in"
      subtitle="Use your registered email and password."
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="font-semibold text-brand-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert type={statusMessage?.type}>{statusMessage?.text}</Alert>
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
        <PasswordInput
          id="password"
          name="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Button type="submit" className="mt-1 w-full">
          Log in
        </Button>
      </form>
    </AuthCard>
  );
}
