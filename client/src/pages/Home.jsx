import { Link } from "react-router-dom";
import { APP_NAME, TAGLINE } from "../config/app";

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="py-6">
        <h1 className="mb-3 text-4xl font-extrabold text-primary">{APP_NAME}</h1>
        <p className="mb-6 max-w-xl text-lg text-muted">{TAGLINE}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link to="/start" className="btn btn-cta">Start your complaint</Link>
          <Link to="/rights" className="btn btn-outline">Know your rights</Link>
        </div>
      </section>

      {/* Quick test of cards + shadows: delete later */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="card shadow-s2">
          <h2 className="mb-1 text-lg font-bold">Step 1</h2>
          <p className="text-muted">Tell us what went wrong.</p>
        </div>
        <div className="card shadow-s2">
          <h2 className="mb-1 text-lg font-bold">Step 2</h2>
          <p className="text-muted">Get a draft complaint.</p>
        </div>
        <div className="card shadow-s2">
          <h2 className="mb-1 text-lg font-bold">Step 3</h2>
          <p className="text-muted">Collect evidence and escalate.</p>
        </div>
      </section>
    </div>
  );
}