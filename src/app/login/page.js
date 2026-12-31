"use client";

import { useState } from "react";
import { Barlow, Barlow_Condensed, Yellowtail } from "next/font/google";
import styles from "./login.module.css";
import NeonCursor from "./NeonCursor";

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-barlow",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-barlow-condensed",
});

const yellowtail = Yellowtail({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-script",
});

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: "", cls: "", tag: "" };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  const levels = [
    { label: "Easy Target", tag: "25%", cls: "lvl1" },
    { label: "Easy Target", tag: "25%", cls: "lvl1" },
    { label: "Street Level", tag: "50%", cls: "lvl2" },
    { label: "Heist Ready", tag: "75%", cls: "lvl3" },
    { label: "Vault Locked", tag: "100%", cls: "lvl4" },
  ];
  const clamped = Math.max(1, Math.min(4, score));
  return { score: clamped, ...levels[clamped] };
}

export default function AuthPage() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [showPassword, setShowPassword] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accessBanner, setAccessBanner] = useState(false);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const [regData, setRegData] = useState({
    fullName: "",
    email: "",
    phone: "",
    college: "",
    password: "",
    agree: false,
  });

  const pwStrength = getPasswordStrength(regData.password);

  const toggleMode = () => {
    setMode((prev) => (prev === "login" ? "register" : "login"));
    setErrors({});
    setStatusMsg("");
    setShowPassword(false);
  };

  const handleLoginChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLoginData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    setStatusMsg("");
  };

  const handleRegChange = (e) => {
    const { name, value, type, checked } = e.target;
    setRegData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    setStatusMsg("");
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!loginData.email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginData.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!loginData.password) {
      nextErrors.password = "Enter your password.";
    } else if (loginData.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 900));
    setIsSubmitting(false);
    setStatusMsg("Signed in successfully! Welcome back to Xenia '27.");
    setAccessBanner(true);
  };

  const handleRegSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!regData.fullName.trim() || regData.fullName.trim().length < 2) {
      nextErrors.fullName = "Enter your full name.";
    }

    if (!regData.email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regData.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    const digits = regData.phone.replace(/\D/g, "");
    if (!digits) {
      nextErrors.phone = "Enter your 10-digit phone number.";
    } else if (digits.length !== 10) {
      nextErrors.phone = "Phone number must be 10 digits.";
    }

    if (!regData.college.trim()) {
      nextErrors.college = "Enter your college name.";
    }

    if (!regData.password) {
      nextErrors.password = "Create a password.";
    } else if (regData.password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    if (!regData.agree) {
      nextErrors.agree = "Please accept the terms and rules to continue.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 900));
    setIsSubmitting(false);
    setStatusMsg("Account created! You are registered for Xenia '27.");
    setAccessBanner(true);
  };

  return (
    <main
      className={`${styles.wrapper} ${barlow.variable} ${barlowCondensed.variable} ${yellowtail.variable}`}
    >
      <NeonCursor />

      {/* ─── LEFT HALF: SWITCHES BETWEEN LOGIN & REGISTRATION ─── */}
      <section className={styles.leftPanel} aria-live="polite">
        <div className={styles.logoBadge}>
          <img
            src="/logo.png"
            alt="Xenia '27 Logo"
            className={styles.logoImg}
          />
        </div>

        <div key={mode} className={`${styles.formContainer} ${styles.formTransition}`}>
          <p className={styles.eyebrow}>XENIA &apos;27 • PICT CSI</p>

          {mode === "login" ? (
            <>
              <h1 className={styles.title}>Welcome Back</h1>
              <p className={styles.subtitle}>
                Sign in to access your event dashboard and tournament passes.
              </p>

              <form className={styles.form} onSubmit={handleLoginSubmit} noValidate>
                {statusMsg && (
                  <div className={styles.statusBanner} role="status">
                    {statusMsg}
                  </div>
                )}

                <div className={styles.field}>
                  <label htmlFor="login-email" className={styles.label}>
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="enter your email address"
                    value={loginData.email}
                    onChange={handleLoginChange}
                    aria-invalid={Boolean(errors.email)}
                    className={`${styles.input} ${styles.inputGlow} ${
                      errors.email ? styles.inputError : ""
                    }`}
                  />
                  {errors.email && (
                    <p className={styles.errorText} role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className={styles.field}>
                  <label htmlFor="login-password" className={styles.label}>
                    Password
                  </label>
                  <div className={styles.inputWrap}>
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={loginData.password}
                      onChange={handleLoginChange}
                      aria-invalid={Boolean(errors.password)}
                      className={`${styles.input} ${styles.inputGlow} ${
                        errors.password ? styles.inputError : ""
                      }`}
                    />
                    <button
                      type="button"
                      className={styles.togglePwd}
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                  {errors.password && (
                    <p className={styles.errorText} role="alert">
                      {errors.password}
                    </p>
                  )}
                </div>

                <div className={styles.rowBetween}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      name="remember"
                      checked={loginData.remember}
                      onChange={handleLoginChange}
                      className={styles.checkbox}
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    className={styles.textBtn}
                    onClick={() =>
                      setStatusMsg("Password reset link feature coming soon.")
                    }
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={styles.primaryBtn}
                >
                  <span className={styles.btnContent}>
                    {isSubmitting && <span className={styles.spinner} />}
                    {isSubmitting ? "Verifying..." : "Log In"}
                  </span>
                </button>
              </form>

              <p className={styles.helperNote}>
                Don&apos;t have an account? Use the register panel on the right.
              </p>
            </>
          ) : (
            <>
              <h1 className={styles.title}>Join Xenia &apos;27</h1>
              <p className={styles.subtitle}>
                Create your account to register for Hackathon and flagship events.
              </p>

              <form className={styles.form} onSubmit={handleRegSubmit} noValidate>
                {statusMsg && (
                  <div className={styles.statusBanner} role="status">
                    {statusMsg}
                  </div>
                )}

                <div className={styles.gridTwo}>
                  <div className={styles.field}>
                    <label htmlFor="reg-name" className={styles.label}>
                      Full Name
                    </label>
                    <input
                      id="reg-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      placeholder="Your Name"
                      value={regData.fullName}
                      onChange={handleRegChange}
                      aria-invalid={Boolean(errors.fullName)}
                      className={`${styles.input} ${styles.inputGlow} ${
                        errors.fullName ? styles.inputError : ""
                      }`}
                    />
                    {errors.fullName && (
                      <p className={styles.errorText} role="alert">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="reg-email" className={styles.label}>
                      Email Address
                    </label>
                    <input
                      id="reg-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={regData.email}
                      onChange={handleRegChange}
                      aria-invalid={Boolean(errors.email)}
                      className={`${styles.input} ${styles.inputGlow} ${
                        errors.email ? styles.inputError : ""
                      }`}
                    />
                    {errors.email && (
                      <p className={styles.errorText} role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className={styles.gridTwo}>
                  <div className={styles.field}>
                    <label htmlFor="reg-phone" className={styles.label}>
                      Phone Number
                    </label>
                    <input
                      id="reg-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="9876543210"
                      value={regData.phone}
                      onChange={handleRegChange}
                      aria-invalid={Boolean(errors.phone)}
                      className={`${styles.input} ${styles.inputGlow} ${
                        errors.phone ? styles.inputError : ""
                      }`}
                    />
                    {errors.phone && (
                      <p className={styles.errorText} role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="reg-college" className={styles.label}>
                      College Name
                    </label>
                    <input
                      id="reg-college"
                      name="college"
                      type="text"
                      placeholder="PICT, Pune"
                      value={regData.college}
                      onChange={handleRegChange}
                      aria-invalid={Boolean(errors.college)}
                      className={`${styles.input} ${styles.inputGlow} ${
                        errors.college ? styles.inputError : ""
                      }`}
                    />
                    {errors.college && (
                      <p className={styles.errorText} role="alert">
                        {errors.college}
                      </p>
                    )}
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="reg-password" className={styles.label}>
                    Password
                  </label>
                  <div className={styles.inputWrap}>
                    <input
                      id="reg-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                      value={regData.password}
                      onChange={handleRegChange}
                      aria-invalid={Boolean(errors.password)}
                      className={`${styles.input} ${styles.inputGlow} ${
                        errors.password ? styles.inputError : ""
                      }`}
                    />
                    <button
                      type="button"
                      className={styles.togglePwd}
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  {regData.password && (
                    <div className={styles.strengthWrap}>
                      <div className={styles.strengthBars}>
                        {[1, 2, 3, 4].map((n) => (
                          <span
                            key={n}
                            className={`${styles.strengthSeg} ${
                              n <= pwStrength.score ? styles[pwStrength.cls] : ""
                            }`}
                          />
                        ))}
                      </div>
                      <div className={styles.strengthMeta}>
                        <span
                          className={`${styles.strengthText} ${
                            styles[pwStrength.cls + "Text"]
                          }`}
                        >
                          {pwStrength.label}
                        </span>
                        <span className={styles.strengthTag}>{pwStrength.tag}</span>
                      </div>
                    </div>
                  )}

                  {errors.password && (
                    <p className={styles.errorText} role="alert">
                      {errors.password}
                    </p>
                  )}
                </div>

                <div className={styles.field}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      name="agree"
                      checked={regData.agree}
                      onChange={handleRegChange}
                      className={styles.checkbox}
                    />
                    I agree to the terms and rules of Xenia &apos;27
                  </label>
                  {errors.agree && (
                    <p className={styles.errorText} role="alert">
                      {errors.agree}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={styles.primaryBtn}
                >
                  <span className={styles.btnContent}>
                    {isSubmitting && <span className={styles.spinner} />}
                    {isSubmitting ? "Creating..." : "Create Account"}
                  </span>
                </button>
              </form>

              <p className={styles.helperNote}>
                Already registered? Use the log in panel on the right.
              </p>
            </>
          )}

          <p className={styles.clubFooter}>PICT Computer Society of India</p>
        </div>
      </section>

      {/* ─── RIGHT HALF: MASCOT & REGISTER / LOG IN SWITCH ─── */}
      <aside className={styles.rightPanel}>
        <div className={styles.brandHeader}>
          <h2 className={styles.brandTitle}>Xenia &apos;27</h2>
          <p className={styles.brandScript}>Neon Nights</p>
          <p className={styles.brandTagline}>The Flagship Event • PICT CSI</p>
        </div>

        <div className={styles.mascotWrap}>
          <img
            src="/mascot.avif"
            alt="Xenia '27 Pink Alligator Mascot"
            data-dino="true"
            className={styles.mascotImg}
          />
        </div>

        <div className={styles.switchBox}>
          <button type="button" className={styles.switchBtn} onClick={toggleMode}>
            {mode === "login" ? "Register" : "Log In"}
          </button>
          <p className={styles.switchCaption}>
            {mode === "login"
              ? "New to Xenia? Sign up for an account"
              : "Already registered? Sign in to your account"}
          </p>
        </div>
      </aside>

      {/* ─── GTA BANNER (LOGIN vs CREATE ACCOUNT) ─── */}
      {accessBanner && (
        <div
          className="gta-banner-wrap"
          aria-live="assertive"
          onAnimationEnd={(e) => {
            if (e.animationName === "gtaFade") setAccessBanner(false);
          }}
        >
          <div className="gta-banner passed">
            <div className="gta-banner-title">
              {mode === "login" ? "ACCESS GRANTED" : "CREW JOINED"}
            </div>
            <div className="gta-banner-sub">
              {mode === "login"
                ? "MISSION PASSED · WELCOME BACK TO XENIA '27"
                : "PROFILE CREATED · WELCOME TO XENIA '27"}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}