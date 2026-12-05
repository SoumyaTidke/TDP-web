import { Check } from "lucide-react";

// steps = ["Issue", "Details", ...], current = 0-based index
// Mobile: "Step 2 of 6" + progress bar.  Desktop (md+): full numbered stepper.
export default function Stepper({ steps, current }) {
  const percent = ((current + 1) / steps.length) * 100;
  return (
    <div>
      <div className="md:hidden">
        <p className="mb-2 text-sm font-semibold">
          Step {current + 1} of {steps.length}: {steps[current]}
        </p>
        <div
          className="h-2 rounded-full bg-line"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={current + 1}
          aria-label="Wizard progress"
        >
          <div className="h-2 rounded-full bg-primary" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <ol className="hidden items-center md:flex">
        {steps.map((label, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li
              key={label}
              aria-current={active ? "step" : undefined}
              className="flex flex-1 items-center last:flex-none"
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  done
                    ? "bg-success text-surface"
                    : active
                    ? "bg-primary text-surface"
                    : "border border-line text-muted"
                }`}
              >
                {done ? <Check size={16} aria-hidden="true" /> : i + 1}
              </span>
              <span className={`ml-2 text-sm font-medium ${active ? "text-ink" : "text-muted"}`}>
                {label}
              </span>
              {i < steps.length - 1 && (
                <span className="mx-3 h-px flex-1 bg-line" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}