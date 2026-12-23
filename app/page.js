import Link from "next/link";
import styles from "./page.module.css";

function Icon({ name, size = 20 }) {
  const paths = {
    brand: <><path d="M4 5h9l7 7-7 7H4z" /><path d="M8 9h5l3 3-3 3H8z" /></>,
    form: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
    dashboard: <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="3" y="14" width="8" height="7" rx="1.5" /><rect x="14" y="11" width="7" height="10" rx="1.5" /></>,
    tools: <><path d="M4 7h16M4 12h16M4 17h16" /><circle cx="9" cy="7" r="2" /><circle cx="15" cy="12" r="2" /><circle cx="10" cy="17" r="2" /></>,
    arrow: <><path d="M4 12h15M14 7l5 5-5 5" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const areas = [
  { icon: "form", title: "Request a service", description: "Submit a customer enquiry with service details and start the allocation flow.", href: "/request-service", action: "Open enquiry form" },
  { icon: "dashboard", title: "Provider dashboard", description: "Explore assigned leads, quota balances, search and service filters.", href: "/dashboard", action: "View dashboard" },
  { icon: "tools", title: "Test workspace", description: "Generate test enquiries and inspect provider quotas and pending allocations.", href: "/test-tools", action: "Open test tools" },
];

export default function Home() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.brand} aria-label="Prowider home">
            <span className={styles.brandMark}><Icon name="brand" size={25} /></span>
            <span>Prowider</span>
          </Link>
          <nav className={styles.nav} aria-label="Main navigation">
            <Link href="/request-service">Enquiry</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/test-tools">Test tools</Link>
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}><span className={styles.dot} /> Lead distribution platform</span>
            <h1>Every enquiry, routed with purpose.</h1>
            <p>Explore a full-stack workflow for customer requests, provider allocation and monthly quota tracking.</p>
            <div className={styles.heroActions}>
              <Link href="/request-service" className={styles.primary}>Request a service <Icon name="arrow" size={18} /></Link>
              <Link href="/dashboard" className={styles.secondary}>View dashboard</Link>
            </div>
          </div>
          <div className={styles.visual} aria-label="Illustration of the allocation workflow">
            <div className={styles.visualTop}><span>Allocation preview</span><span className={styles.preview}>Illustration</span></div>
            <div className={styles.flowInput}><span className={styles.flowIcon}><Icon name="form" /></span><span>Customer enquiry<small>Service request</small></span></div>
            <div className={styles.connector} />
            <div className={styles.engine}><span className={styles.engineDot} /> Allocation engine</div>
            <div className={styles.connector} />
            <div className={styles.providers}>
              {[1, 2, 3].map(n => <div key={n}><span>P{n}</span><small>Provider</small></div>)}
            </div>
          </div>
        </section>

        <section className={styles.explore} aria-labelledby="explore-title">
          <div className={styles.sectionHead}>
            <div><span className={styles.kicker}>Workspace</span><h2 id="explore-title">Explore the platform</h2></div>
            <p>Choose a view to get started.</p>
          </div>
          <div className={styles.cards}>
            {areas.map(area => (
              <Link href={area.href} key={area.href} className={styles.card}>
                <span className={styles.cardIcon}><Icon name={area.icon} size={23} /></span>
                <h3>{area.title}</h3>
                <p>{area.description}</p>
                <span className={styles.cardLink}>{area.action} <Icon name="arrow" size={17} /></span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <footer className={styles.footer}><span>Prowider</span><span>Lead generation &amp; distribution</span></footer>
    </div>
  );
}
