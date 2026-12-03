"use client";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ArrowRight, Loader } from "lucide-react";
import Logo from "../../assets/svg/logo.svg";
import Logo_light from "../../assets/svg/logo-light.svg";
import styles from "./AuthPopup.module.css";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const AuthPopup = ({ isOpen, onClose, onLoginSuccess }) => {
  const [step, setStep] = useState("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const { theme } = useTheme(); // Add this

  const popupRef = useRef(null);
  const inputRefs = useRef([]);
  const { login } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setStep("phone");
      setPhoneNumber("");
      setOtpCode(["", "", "", "", "", ""]);
      setError("");
      setTimer(60);
      setCanResend(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (step === "otp") {
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  }, [step]);

  useEffect(() => {
    let interval = null;
    if (step === "otp" && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "auto";
    };
  }, [isOpen, onClose]);

  const handlePhoneSubmit = async () => {
    if (phoneNumber.length < 11) {
      setError("لطفاً شماره موبایل معتبر وارد کنید");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phoneNumber }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "خطا در ارسال کد تأیید");
      }

      setStep("otp");
      setTimer(60);
      setCanResend(false);
      setOtpCode(["", "", "", "", "", ""]);

      // Show OTP in development only
      if (process.env.NODE_ENV === "development" && data.otp) {
        console.log("📱 [DEV] OTP:", data.otp);
      }
    } catch (err) {
      setError(err.message || "خطا در ارسال کد تأیید");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otpCode];
    newOtp[index] = value.slice(-1);
    setOtpCode(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpSubmit = async () => {
    const code = otpCode.join("");
    if (code.length < 6) {
      setError("لطفاً کد تأیید ۶ رقمی را وارد کنید");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumber,
          otpCode: code,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "کد تأیید نامعتبر است");
      }

      if (data.user) {
        login(data.user);
      }

      if (onLoginSuccess) {
        onLoginSuccess(data.user);
      }

      onClose();
    } catch (err) {
      setError(err.message || "خطا در تأیید کد");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phoneNumber }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "خطا در ارسال مجدد کد");
      }

      setTimer(60);
      setCanResend(false);

      if (process.env.NODE_ENV === "development" && data.otp) {
        console.log("📱 [DEV] New OTP:", data.otp);
      }
    } catch (err) {
      setError(err.message || "خطا در ارسال مجدد کد");
    } finally {
      setIsLoading(false);
    }
  };

  const goBack = () => {
    setStep("phone");
    setError("");
    setOtpCode(["", "", "", "", "", ""]);
  };

  if (!isOpen) return null;

  const buttonText = isLoading ? (
    <Loader className={styles.spinner} size={24} />
  ) : step === "phone" ? (
    "ورود / ثبت‌نام"
  ) : (
    "تأیید و ورود"
  );

  return (
    <div className={styles.overlay}>
      <div className={styles.popup} ref={popupRef}>
        <div className={styles.header}>
          <button className={styles.closeButton} onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.titleSection}>
            <Link href="/" className={styles.logoWrapper} onClick={onClose}>
              <Image
                src={theme === "dark" ? Logo : Logo_light}
                alt="آولیس"
                width={120}
                height={40}
                className={styles.logoImage}
                priority
              />
            </Link>
            {/* <h2 className={styles.title}>
              {step === "phone" ? "ورود به آولیس" : "تأیید کد"}
            </h2> */}
            <p className={styles.subtitle}>
              {step === "phone"
                ? "با شماره موبایل وارد شوید"
                : `کد تأیید به شماره ${phoneNumber} ارسال شد`}
            </p>
          </div>

          {step === "phone" && (
            <div className={styles.phoneSection}>
              <div className={styles.inputGroup}>
                <div className={styles.inputWrapper}>
                  <input
                    type="tel"
                    className={styles.input}
                    placeholder="۰۹۱۲ XXX XX XX"
                    value={phoneNumber}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^\d]/g, "");
                      setPhoneNumber(value);
                      setError("");
                    }}
                    maxLength="11"
                    autoFocus
                  />
                  <div className={styles.inputLeftContent}>
                    <span className={styles.inputPrefix}>+98</span>
                  </div>
                </div>
                {error && <span className={styles.errorText}>{error}</span>}
              </div>

              <button
                className={styles.submitButton}
                onClick={handlePhoneSubmit}
                disabled={isLoading || phoneNumber.length < 11}>
                {buttonText}
              </button>

              <div className={styles.termsSection}>
                <p className={styles.termsText}>
                  با ورود و ثبت‌نام، شما
                  <Link href={"/terms"} className={styles.termsLink}>
                    قوانین و مقررات
                  </Link>
                  {" و "}
                  <Link href={"/privacy"} className={styles.termsLink}>
                    حریم خصوصی
                  </Link>
                  {" را می‌پذیرید"}
                </p>
              </div>
            </div>
          )}

          {step === "otp" && (
            <div className={styles.otpSection}>
              <p className={styles.otpHint}>کد ۶ رقمی را وارد کنید</p>

              <div className={styles.otpInputs}>
                {otpCode.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    className={styles.otpInput}
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  />
                ))}
              </div>

              {error && <span className={styles.errorText}>{error}</span>}

              <div className={styles.timerSection}>
                {canResend ? (
                  <button
                    className={styles.resendButton}
                    onClick={handleResendCode}
                    disabled={isLoading}>
                    ارسال مجدد کد
                  </button>
                ) : (
                  <span className={styles.timerText}>
                    ارسال مجدد کد تا {timer} ثانیه
                  </span>
                )}
              </div>

              <button
                className={styles.submitButton}
                onClick={handleOtpSubmit}
                disabled={isLoading || otpCode.some((d) => !d)}>
                {buttonText}
              </button>

              <button className={styles.backLink} onClick={goBack}>
                <ArrowRight size={16} />
                تغییر شماره موبایل
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthPopup;
