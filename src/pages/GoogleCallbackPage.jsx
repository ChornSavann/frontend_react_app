import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";

export default function GoogleCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const oauthError = searchParams.get("error");
    const savedState = sessionStorage.getItem("google_oauth_state");

    if (oauthError) {
      setError(`Google Sign-In ត្រូវបានបដិសេធ (${oauthError})`);
      return;
    }
    if (!code || !state || state !== savedState) {
      setError("State មិនត្រឹមត្រូវ ឬបាត់ authorization code។");
      return;
    }

    sessionStorage.removeItem("google_oauth_state");

    (async () => {
      try {
        const { data } = await api.post("/auth/google/callback", {
          code,
          redirect_uri: `${window.location.origin}/auth/google/callback`,
        });

        if (data?.token) {
          localStorage.setItem("token", data.token);
        }
        navigate("/dashboard", { replace: true });
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            "មិនអាចផ្ទៀងផ្ទាត់គណនី Google ជាមួយ Server បានទេ។"
        );
      }
    })();
  }, [searchParams, navigate]);

  if (error) {
    return (
      <div style={{ padding: 32, textAlign: "center" }}>
        <p>{error}</p>
        <button type="button" onClick={() => navigate("/login", { replace: true })}>
          ត្រឡប់ទៅ Login
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: 32, textAlign: "center" }}>
      កំពុងផ្ទៀងផ្ទាត់គណនី Google...
    </div>
  );
}