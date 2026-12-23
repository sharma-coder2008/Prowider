"use client";

import { useState } from "react";

const field = { display: "block", width: "100%", padding: 8, marginBottom: 12 };

export default function RequestService() {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    setMessage("");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error);
      } else {
        setMessage("Your enquiry has been submitted.");
        form.reset();
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main style={{ maxWidth: 400, margin: "40px auto", padding: 16 }}>
      <h1>Request a Service</h1>
      <form onSubmit={handleSubmit}>
        <input style={field} name="name" placeholder="Name" required />
        <input style={field} name="mobile" placeholder="Mobile (10 digits)" pattern="[0-9]{10}" required />
        <input style={field} name="city" placeholder="City" required />
        <select style={field} name="serviceId" required>
          <option value="1">Service 1</option>
          <option value="2">Service 2</option>
          <option value="3">Service 3</option>
        </select>
        <textarea style={field} name="description" placeholder="Describe your requirement" required />
        <button style={field} disabled={sending}>{sending ? "Submitting..." : "Submit"}</button>
      </form>
      <p>{message}</p>
    </main>
  );
}