import { useEffect, useState } from "react";

interface Fork {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  owner: {
    login: string;
    avatar_url: string;
    html_url: string;
  };
  updated_at: string;
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / 1000
  );
  const intervals: [number, string][] = [
    [31536000, "year"],
    [2592000, "month"],
    [86400, "day"],
    [3600, "hour"],
    [60, "minute"],
  ];
  for (const [secs, label] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count} ${label}${count > 1 ? "s" : ""} ago`;
  }
  return "just now";
}

function displayName(repoName: string): string {
  return repoName.replace(/^jigma-/, "");
}

const UPSTREAM = "figmatom/jigma";

export default function App() {
  const [jigs, setJigs] = useState<Fork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`https://api.github.com/repos/${UPSTREAM}/forks?sort=newest&per_page=100`)
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        return res.json();
      })
      .then((forks: Fork[]) => {
        setJigs(forks.filter((f) => f.full_name !== UPSTREAM));
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: "2rem", maxWidth: 960, margin: "0 auto" }}>
      <header style={{ marginBottom: "2rem" }}>
        <h1 style={{ margin: 0, fontSize: "2rem" }}>jigjam</h1>
        <p style={{ margin: "0.25rem 0 0", color: "#666" }}>
          Discover and explore all jigs
        </p>
      </header>

      {loading && <p>Loading jigs...</p>}
      {error && <p style={{ color: "crimson" }}>Error: {error}</p>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "1rem",
        }}
      >
        {jigs.map((jig) => (
          <a
            key={jig.id}
            href={jig.html_url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: 8,
              padding: "1rem",
              textDecoration: "none",
              color: "inherit",
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
              transition: "box-shadow 0.15s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)")
            }
            onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "none")}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <img
                src={jig.owner.avatar_url}
                alt={jig.owner.login}
                style={{ width: 24, height: 24, borderRadius: "50%" }}
              />
              <span style={{ fontSize: "0.85rem", color: "#666" }}>
                {jig.owner.login}
              </span>
            </div>
            <div>
              <strong style={{ fontSize: "1.1rem" }}>
                {displayName(jig.name)}
              </strong>
              {jig.description && (
                <p style={{ margin: "0.25rem 0 0", fontSize: "0.9rem", color: "#444" }}>
                  {jig.description}
                </p>
              )}
            </div>
            <span style={{ fontSize: "0.8rem", color: "#999", marginTop: "auto" }}>
              Updated {timeAgo(jig.updated_at)}
            </span>
          </a>
        ))}
      </div>

      {!loading && !error && jigs.length === 0 && (
        <p style={{ color: "#999" }}>No jigs found yet.</p>
      )}
    </div>
  );
}
