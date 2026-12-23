"use client";

import { useState } from "react";

export default function LocalTools() {
  const [paymentId, setPaymentId] = useState("");
  const [leadId, setLeadId] = useState("");
  const [command, setCommand] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  function showCommand(value) {
    setCommand(value);
    setCopyMessage("");
  }

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(command);
      setCopyMessage("Copied.");
    } catch {
      setCopyMessage("Select and copy the command below.");
    }
  }

  const paymentValid = /^[1-9][0-9]*$/.test(paymentId);
  const leadValid = /^[1-9][0-9]*$/.test(leadId);

  return (
    <section style={{ border: "1px solid #ccc", padding: 16, marginBottom: 24 }}>
      <h2>Local test commands</h2>
      <p>These controls prepare commands to run in your project terminal. They do not execute them in the browser. Use a test database.</p>
      <h3>Payment simulation</h3>
      <label>Payment ID{" "}<input type="number" min="1" value={paymentId} onChange={e => setPaymentId(e.target.value)} /></label>
      <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
        {["SUCCEEDED", "FAILED"].map(outcome => (
          <button key={outcome} type="button" disabled={!paymentValid}
            onClick={() => showCommand("node --env-file=.env.local scripts/simulate-payment.mjs " + paymentId + " " + outcome)}>
            Prepare {outcome.toLowerCase()}
          </button>
        ))}
      </div>
      <h3>Retry a pending allocation</h3>
      <label>Lead ID{" "}<input type="number" min="1" value={leadId} onChange={e => setLeadId(e.target.value)} /></label>{" "}
      <button type="button" disabled={!leadValid}
        onClick={() => showCommand("node --env-file=.env.local scripts/retry-allocation.mjs " + leadId)}>
        Prepare allocation retry
      </button>
      <h3>Notification simulation</h3>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" onClick={() => showCommand("node --env-file=.env.local scripts/process-notifications.mjs --fail-once")}>Prepare failure test</button>
        <button type="button" onClick={() => showCommand("node --env-file=.env.local scripts/process-notifications.mjs")}>Prepare retry</button>
      </div>
      {command && (
        <div style={{ marginTop: 16 }}>
          <label>Run in PowerShell
            <input readOnly value={command} style={{ display: "block", width: "100%" }} onFocus={e => e.target.select()} />
          </label>
          <button type="button" onClick={copyCommand}>Copy command</button> {copyMessage}
        </div>
      )}
      <p>Webhook test controls are not available.</p>
    </section>
  );
}
