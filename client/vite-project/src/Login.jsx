import { useState } from "react";

export default function Login({ onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.includes("@")) {
      setError("Enter your name and a valid email");
      return;
    }
    const user = { name: name.trim(), email: email.trim().toLowerCase() };
    localStorage.setItem("user", JSON.stringify(user));
    onLogin(user);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#111a3b" }}>
      <form onSubmit={submit} style={{ background: "white", padding: 32, borderRadius: 16, width: 340 }}>
        <h2 style={{ margin: "0 0 4px" }}>♾ DevFlow</h2>
        <p style={{ color: "#64748b", margin: "0 0 20px" }}>Sign in to continue</p>
        <input style={{ width: "100%" }} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        <input style={{ width: "100%" }} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
        {error && <p style={{ color: "tomato" }}>{error}</p>}
        <button type="submit" style={{ width: "100%" }}>Sign in</button>
      </form>
    </div>
  );
}
