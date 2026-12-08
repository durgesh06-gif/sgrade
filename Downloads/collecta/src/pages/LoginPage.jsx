// Log in / register page with field-level validation.
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const validateField = (field, value) => {
  const v = value.trim();
  if (field === "name") {
    if (!v) return "Please enter your full name.";
    if (v.length < 2) return "Name must contain at least 2 characters.";
    if (!/^[a-zA-Z]+(?:[ '-][a-zA-Z]+)*$/.test(v)) return "Use letters only (spaces, apostrophes and hyphens are allowed).";
  }
  if (field === "email") {
    if (!v) return "Please enter your email address.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Enter a valid email address (e.g. name@example.com).";
  }
  if (field === "password") {
    if (!value) return "Please enter your password.";
    if (value.length < 8) return "Password must be at least 8 characters long.";
    if (!/[A-Z]/.test(value)) return "Add at least one uppercase letter.";
    if (!/[a-z]/.test(value)) return "Add at least one lowercase letter.";
    if (!/[0-9]/.test(value)) return "Add at least one number.";
  }
  return "";
};

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fields = mode === "register" ? ["name", "email", "password"] : ["email", "password"];
  const errors = Object.fromEntries(fields.map((field) => [
    field, (touched[field] || submitted) ? validateField(field, form[field]) : ""
  ]));

  const update = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };
  const blur = (field) => () => setTouched((prev) => ({ ...prev, [field]: true }));

  const submit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTouched(Object.fromEntries(fields.map((field) => [field, true])));
    if (fields.some((field) => validateField(field, form[field]))) return;
    login({ name: form.name.trim() || form.email.trim() }); // Demo authentication; connect an API for real accounts.
    navigate(location.state?.from || "/", { replace: true });
  };

  const fieldClass = (field) => `form-control ${errors[field] ? "is-invalid" : ((touched[field] || submitted) && form[field] ? "is-valid" : "")}`;

  return (
    <div className="container py-5" style={{ maxWidth: 440 }}>
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          {location.state?.reason && <div className="alert alert-info py-2">{location.state.reason}</div>}
          <ul className="nav nav-pills nav-fill mb-4">
            {["login", "register"].map((m) => (
              <li className="nav-item" key={m}>
                <button type="button" className={`nav-link ${mode === m ? "active bg-dark" : "text-dark"}`}
                  onClick={() => { setMode(m); setTouched({}); setSubmitted(false); }}>
                  {m === "login" ? "Log in" : "Register"}
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={submit} noValidate>
            {mode === "register" && (
              <div className="mb-3">
                <label className="form-label" htmlFor="name">Full name</label>
                <input id="name" autoComplete="name" className={fieldClass("name")} value={form.name}
                  onChange={update("name")} onBlur={blur("name")} aria-describedby="name-error" />
                {errors.name && <div id="name-error" className="field-error" role="alert">{errors.name}</div>}
              </div>
            )}
            <div className="mb-3">
              <label className="form-label" htmlFor="email">Email</label>
              <input id="email" type="email" autoComplete="email" className={fieldClass("email")}
                value={form.email} onChange={update("email")} onBlur={blur("email")} aria-describedby="email-error" />
              {errors.email && <div id="email-error" className="field-error" role="alert">{errors.email}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="pw">Password</label>
              <input id="pw" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"}
                className={fieldClass("password")} value={form.password} onChange={update("password")}
                onBlur={blur("password")} aria-describedby="password-error" />
              {errors.password && <div id="password-error" className="field-error" role="alert">{errors.password}</div>}
              {mode === "register" && <div className="form-text">Use 8+ characters with uppercase, lowercase and a number.</div>}
            </div>
            <button className="btn btn-gold w-100" type="submit">
              {mode === "login" ? "Log in" : "Create account"}
            </button>
            {mode === "login" && <div className="text-center mt-3"><a href="#" className="small">Forgot password?</a></div>}
          </form>
        </div>
      </div>
    </div>
  );
}
