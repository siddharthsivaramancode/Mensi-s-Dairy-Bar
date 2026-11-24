// Live open/closed pill: re-checks every minute. Shows "Hours: owner to confirm" while HOURS (data.js) is null.
import { useEffect, useState } from "react";
import { shopStatus } from "../data.js";

export default function Status({ className = "" }) {
  const [s, setS] = useState(shopStatus);
  useEffect(() => { const t = setInterval(() => setS(shopStatus()), 60000); return () => clearInterval(t); }, []);
  return (
    <a href="#visit" className={`status is-${s.state} ${className}`} aria-label={`${s.label}. See hours and location`}>
      <span className="status-dot" aria-hidden="true" />{s.label}
    </a>
  );
}
