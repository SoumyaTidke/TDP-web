import { CHANNEL_LINKS } from "./app";

// ===================================================================
// TODO-VERIFY: Every field name and limit below is a PLACEHOLDER.
// Open each real portal, check its form, then edit this file:
//   - fix the label and limit of each field
//   - set verified: true
//   - set lastVerified to the date you checked, e.g. "2026-12-10"
// The page shows a yellow warning until verified is true.
// ===================================================================

const ISSUE_LABEL = {
  damaged: "Damaged or defective product",
  notDelivered: "Product not delivered",
  refund: "Refund denied or delayed",
  wrongItem: "Wrong item received",
  misleading: "Misleading listing",
};

const dateText = (v) =>
  v
    ? new Date(v).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })
    : "";

// Each field: key, label (the portal's own wording), limit (characters), get(ctx) -> text
// ctx = { data, draft, draftText }
const name = { key: "name", label: "Your name", limit: 80, get: (c) => c.data.name.trim() };
const orderId = { key: "orderId", label: "Order ID", limit: 50, get: (c) => c.data.orderId.trim() };
const amount = {
  key: "amount",
  label: "Amount in dispute (₹)",
  limit: 12,
  get: (c) => c.data.amount.trim(),
};

export const PORTALS = [
  {
    id: "seller",
    url: null, // no single portal
    verified: false,
    lastVerified: null,
    fields: [
      { key: "subject", label: "Subject", limit: 150, get: (c) => c.draft.subject },
      {
        key: "message",
        label: "Message to the grievance officer",
        limit: 3000,
        get: (c) => c.draftText || c.draft.text,
      },
      orderId,
    ],
  },
  {
    id: "nch",
    url: CHANNEL_LINKS[1],
    verified: false,
    lastVerified: null,
    fields: [
      name,
      { key: "company", label: "Company or seller name", limit: 100, get: (c) => c.data.platform.trim() },
      orderId,
      amount,
      { key: "category", label: "Type of problem", limit: 100, get: (c) => ISSUE_LABEL[c.data.disputeType] || "" },
      { key: "description", label: "Describe your complaint", limit: 1000, get: (c) => c.draft.problem },
      { key: "relief", label: "What you want", limit: 500, get: (c) => c.draft.relief },
    ],
  },
  {
    id: "ejagriti",
    url: CHANNEL_LINKS[2],
    verified: false,
    lastVerified: null,
    fields: [
      name,
      { key: "opposite", label: "Opposite party (company)", limit: 100, get: (c) => c.data.platform.trim() },
      orderId,
      amount,
      { key: "date", label: "Date of purchase", limit: 20, get: (c) => dateText(c.data.purchaseDate) },
      {
        key: "facts",
        label: "Facts of the case",
        limit: 3000,
        get: (c) => {
          const d = c.data;
          const bits = [
            `Order ${d.orderId.trim() || "[Order ID]"} on ${d.platform.trim()}`,
            d.purchaseDate ? `bought on ${dateText(d.purchaseDate)}` : "",
            d.amount ? `for ₹${d.amount.trim()}` : "",
          ].filter(Boolean);
          return `${bits.join(", ")}.\n\n${c.draft.problem}`;
        },
      },
      { key: "relief", label: "Relief sought", limit: 1000, get: (c) => c.draft.relief },
    ],
  },
];