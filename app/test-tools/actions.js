"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TestActions() {
  const router = useRouter();
  const [serviceId, setServiceId] = useState(2);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState([]);

  async function generate(count) {
    if (!window.confirm("This submits " + count + " test enquiries to the configured database. Continue?")) return;
    setRunning(true);
    setResults([]);
    const start = Date.now();
    try {
      const requests = Array.from({ length: count }, async (_, index) => {
        const suffix = String((start + index) % 10000000).padStart(7, "0");
        const response = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Test " + suffix,
            mobile: "000" + suffix,
            city: "Test City",
            serviceId: Number(serviceId),
            description: "Test tools enquiry"
          })
        });
        const data = await response.json();
        return {
          number: index + 1,
          result: response.ok ? (data.status ?? "SAVED") : (data.error ?? "Request failed"),
          leadId: data.id ?? null
        };
      });
      const settled = await Promise.allSettled(requests);
      setResults(settled.map((item, index) => item.status === "fulfilled"
        ? item.value
        : { number: index + 1, result: "Request failed", leadId: null }));
      router.refresh();
    } finally {
      setRunning(false);
    }
  }

  return (
    <section style={{ border: "1px solid #ccc", padding: 16, marginBottom: 24 }}>
      <h2>Lead generation</h2>
      <p>These buttons create test records in the configured database. Use a test database for load tests.</p>
      <label>
        Service{" "}
        <select value={serviceId} onChange={(event) => setServiceId(event.target.value)} disabled={running}>
          <option value="1">Service 1</option>
          <option value="2">Service 2</option>
          <option value="3">Service 3</option>
        </select>
      </label>
      <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
        {[1, 10, 20].map((count) => (
          <button key={count} type="button" disabled={running} onClick={() => generate(count)}>
            {count === 1 ? "Generate a test lead" : "Generate " + count + " simultaneously"}
          </button>
        ))}
      </div>
      {running && <p>Submitting test enquiries…</p>}
      {results.length > 0 && (
        <ul>{results.map((item) => (
          <li key={item.number}>Request {item.number}: {item.result}{item.leadId ? " (lead " + item.leadId + ")" : ""}</li>
        ))}</ul>
      )}
    </section>
  );
}
