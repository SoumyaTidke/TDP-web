const ISSUE = {
  damaged: "damaged or defective product",
  notDelivered: "product not delivered",
  refund: "refund denied or delayed",
  wrongItem: "wrong item received",
  misleading: "misleading product listing",
};

function formatDate(value) {
  if (!value) return "[Purchase date]";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function relief(type, money) {
  switch (type) {
    case "damaged":
      return `Repair or replacement of the product, or a full refund of ${money}.`;
    case "notDelivered":
      return `Delivery of the product at the earliest, or a full refund of ${money} if it cannot be delivered.`;
    case "refund":
      return `An immediate refund of ${money} to my original payment method, along with a written reason for the delay.`;
    case "wrongItem":
      return `Pickup of the wrong item and an exchange for the correct item, or a full refund of ${money}.`;
    case "misleading":
      return `A full refund of ${money} and correction of the misleading listing.`;
    default:
      return `A suitable remedy, such as repair, replacement or a full refund of ${money}.`;
  }
}

// data = { disputeType, platform, orderId, amount, purchaseDate, name, description }
export function buildDraft(data) {
  const platform = data.platform.trim() || "[Platform name]";
  const name = data.name.trim() || "[Your name]";
  const orderId = data.orderId.trim() || "[Order ID]";
  const amount = data.amount.trim();
  const amountText = amount ? `₹${amount}` : "[Amount paid]";
  const money = amount ? `₹${amount}` : "the full amount paid";
  const issue = ISSUE[data.disputeType] || "problem with my order";
  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const subject = `Complaint regarding ${issue}, Order ID ${orderId}`;

  const paragraphs = [
    `To,\nThe Grievance Officer,\n${platform}`,
    `Dear Sir/Madam,\nI am writing to complain about the following order placed on ${platform}.`,
    `Purchase details:\n- Order ID: ${orderId}\n- Purchase date: ${formatDate(data.purchaseDate)}\n- Amount paid: ${amountText}`,
    `Problem:\n${data.description.trim()}`,
    `Relief requested:\n${relief(data.disputeType, money)}`,
    `I request you to resolve this complaint within 15 days of receiving it, and to confirm the resolution to me in writing.`,
    `This complaint is made under the Consumer Protection Act, 2019 and the Consumer Protection (E-Commerce) Rules, 2020. If it is not resolved, I may approach the National Consumer Helpline (1915) and the Consumer Commission.`,
    `Yours faithfully,\n${name}\n${today}`,
  ];

  return {
    subject,
    paragraphs,
    problem: data.description.trim(),
    relief: relief(data.disputeType, money),
    text: `Subject: ${subject}\n\n${paragraphs.join("\n\n")}`,
    // Guests only get this: the subject and the first 3 paragraphs
    previewText: `Subject: ${subject}\n\n${paragraphs.slice(0, 3).join("\n\n")}`,
  };
}