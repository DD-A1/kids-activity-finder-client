import { useState } from "react";
import { apiRequest } from "./api.js";

export default function AccountPage({
  audience,
  onHome,
  onSignedIn,
  initialMode = "login",
}) {
  const [mode, setMode] = useState(
    initialMode === "register" ? "register" : "login",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const welcome =
    audience === "provider" ? "Provider account" : "Parent account";
  const intro =
    audience === "provider"
      ? "Log in or create an account to apply as an organization or independent instructor. Approval comes before you can submit activities."
      : "Log in or create an account to save private child profiles and find activities for your family.";

  const submitAccount = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const path =
        mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const data = await apiRequest(path, {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      onSignedIn(data.token);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main>
      <h1>{welcome}</h1>
      <p>{intro}</p>
      <button type="button" onClick={onHome}>
        Home
      </button>
      <form onSubmit={submitAccount}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            required
          />
        </label>
        <button type="submit">
          {mode === "register" ? "Create account" : "Log in"}
        </button>
      </form>
      <button
        type="button"
        onClick={() => setMode(mode === "register" ? "login" : "register")}
      >
        {mode === "register"
          ? "I already have an account"
          : "Create an account"}
      </button>
      {error ? <p>{error}</p> : null}
    </main>
  );
}
