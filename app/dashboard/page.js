"use client";

import { useEffect, useState } from "react";

const SIZE = 5;

function ProviderCard({ provider, search, service }) {
  const [page, setPage] = useState(1);
  const leads = provider.leads.filter((l) =>
    (!service || l.serviceId === Number(service)) &&
    `${l.name} ${l.mobile} ${l.city} ${l.description}`.toLowerCase().includes(search.toLowerCase())
  );
  const pages = Math.max(1, Math.ceil(leads.length / SIZE));
  const current = Math.min(page, pages);

  return (
    <section style={{ border: "1px solid #ccc", padding: 16, marginBottom: 16 }}>
      <h2>{provider.name}</h2>
      <p>
        {provider.services} | Quota: {provider.quota} | Total leads: {provider.leads.length} | Remaining: {provider.remaining}
      </p>
      <ul>
        {leads.slice((current - 1) * SIZE, current * SIZE).map((l) => (
          <li key={l.id}>
            {l.name}, {l.mobile}, {l.city}, Service {l.serviceId}, {l.description} ({new Date(l.date).toLocaleString()})
          </li>
        ))}
      </ul>
      <button disabled={current === 1} onClick={() => setPage(current - 1)}>Prev</button>
      <span> Page {current} of {pages} </span>
      <button disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
    </section>
  );
}

export default function Dashboard() {
  const [providers, setProviders] = useState([]);
  const [search, setSearch] = useState("");
  const [service, setService] = useState("");

  useEffect(() => {
    async function load() {
      const response = await fetch("/api/dashboard", { cache: "no-store" });
      if (response.ok) setProviders(await response.json());
    }
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <main style={{ maxWidth: 800, margin: "20px auto", padding: 16 }}>
      <h1>Provider Dashboard</h1>
      <input placeholder="Search leads" value={search} onChange={(e) => setSearch(e.target.value)} />
      <select value={service} onChange={(e) => setService(e.target.value)}>
        <option value="">All services</option>
        <option value="1">Service 1</option>
        <option value="2">Service 2</option>
        <option value="3">Service 3</option>
      </select>
      {providers.map((p) => (
        <ProviderCard key={p.id} provider={p} search={search} service={service} />
      ))}
    </main>
  );
}