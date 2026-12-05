const DAY = 86400000;
const ago = (d) => new Date(Date.now() - d * DAY).toISOString();

// Sample data for practice. Replaced by real data in Stage 8.
export const MOCK_CASES = [
  { id: "C-001", disputeType: "damaged", platform: "Amazon", orderId: "402-1234567-1234567", amount: "1499", status: "Draft", createdAt: ago(1), sentAt: null },
  { id: "C-002", disputeType: "refund", platform: "Flipkart", orderId: "OD1234567890", amount: "3299", status: "Sent", createdAt: ago(12), sentAt: ago(10) },
  { id: "C-003", disputeType: "wrongItem", platform: "Myntra", orderId: "MYN778899", amount: "899", status: "Escalated", createdAt: ago(40), sentAt: ago(35) },
  { id: "C-004", disputeType: "notDelivered", platform: "Meesho", orderId: "MS445566", amount: "599", status: "Resolved", createdAt: ago(60), sentAt: ago(55) },
  { id: "C-005", disputeType: "misleading", platform: "Ajio", orderId: "AJ998877", amount: "2199", status: "Sent", createdAt: ago(35), sentAt: ago(33) },
  { id: "C-006", disputeType: "damaged", platform: "Nykaa", orderId: "NY112233", amount: "749", status: "Sent", createdAt: ago(30), sentAt: ago(28) },
];