import { useState } from "react";
import { HelpCircle } from "lucide-react";
import Card from "../components/ui/Card";
import StatusChip from "../components/ui/StatusChip";
import Skeleton from "../components/ui/Skeleton";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import GateBanner from "../components/ui/GateBanner";
import FormField from "../components/ui/FormField";
import CopyField from "../components/ui/CopyField";
import Tabs from "../components/ui/Tabs";
import Accordion from "../components/ui/Accordion";
import Stepper from "../components/ui/Stepper";
import Modal from "../components/ui/Modal";
import Tooltip from "../components/ui/Tooltip";
import DataTable from "../components/ui/DataTable";
import { useToast } from "../components/ui/toastContext";

const steps = ["Issue", "Details", "Review", "Draft", "Checklist", "File"];

const rows = [
  { id: "C-001", title: "Damaged phone", status: "Draft" },
  { id: "C-002", title: "Refund delayed", status: "Sent" },
  { id: "C-003", title: "Wrong item", status: "Escalated" },
  { id: "C-004", title: "Not delivered", status: "Resolved" },
];

const columns = [
  { key: "id", label: "Case" },
  { key: "title", label: "Issue" },
  { key: "status", label: "Status", render: (r) => <StatusChip status={r.status} /> },
];

export default function ComponentsDemo() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const toast = useToast();

  const nameError = name.length > 0 && name.length < 3 ? "Enter at least 3 characters" : "";

  return (
    <div className="space-y-10">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Components demo" }]} />
      <h1 className="text-3xl font-bold">Components demo</h1>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Stepper</h2>
        <Stepper steps={steps} current={step} />
        <div className="flex gap-2">
          <button className="btn btn-outline" onClick={() => setStep((s) => Math.max(0, s - 1))}>Back</button>
          <button className="btn btn-primary" onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}>Next</button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Form field + tooltip</h2>
        <div className="max-w-md space-y-4">
          <FormField label="Your name" required value={name} onChange={(e) => setName(e.target.value)} error={nameError} hint="Type 1 or 2 letters to see the error" />
          <FormField as="select" label="Platform" defaultValue="">
            <option value="" disabled>Choose platform</option>
            <option>Amazon</option>
            <option>Flipkart</option>
          </FormField>
          <Tooltip text="The order ID is on your invoice or order email">
            <button type="button" className="btn btn-outline" aria-label="Help about order ID">
              <HelpCircle size={18} aria-hidden="true" /> Order ID help
            </button>
          </Tooltip>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Tabs</h2>
        <Tabs
          tabs={[
            { label: "Draft", content: <Card>Draft content</Card> },
            { label: "Checklist", content: <Card>Checklist content</Card> },
            { label: "Timeline", content: <Card>Timeline content</Card> },
            { label: "File it", content: <Card>File it content</Card> },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Accordion</h2>
        <Accordion
          items={[
            { id: "a", title: "Right to be informed", meta: "Last reviewed: 05 Dec 2026", children: <p>Sample text.</p> },
            { id: "b", title: "Right to seek redressal", meta: "Last reviewed: 05 Dec 2026", children: <p>Sample text.</p> },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Copy field, gate banner, skeleton</h2>
        <CopyField label="Subject (sample)" text="Complaint about damaged product, Order #123" limit={100} />
        <GateBanner />
        <div className="space-y-2">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Data table</h2>
        <DataTable columns={columns} rows={rows} />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Modal + toast</h2>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={() => setOpen(true)}>Open modal</button>
          <button className="btn btn-outline" onClick={() => toast("Saved successfully", "success")}>Success toast</button>
          <button className="btn btn-outline" onClick={() => toast("Something went wrong", "error")}>Error toast</button>
        </div>
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title="Delete this draft?"
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn btn-cta" onClick={() => { setOpen(false); toast("Draft deleted", "success"); }}>Delete</button>
            </>
          }
        >
          <p className="text-muted">This is a sample modal. Press Esc or click outside to close.</p>
        </Modal>
      </section>
    </div>
  );
}