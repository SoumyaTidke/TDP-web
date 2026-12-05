const COMMON = [
  { id: "c1", text: "Order confirmation (screenshot or email) showing the Order ID" },
  { id: "c2", text: "Invoice or payment proof (bank or UPI statement)" },
  { id: "c3", text: "Chats, emails or ticket numbers from your talks with the seller or support" },
  { id: "c4", text: "Screenshot of the product listing as it looked when you ordered" },
];

const SPECIFIC = {
  damaged: [
    { id: "d1", text: "Clear photos or a video of the damage or defect, from several angles" },
    { id: "d2", text: "Photos of the outer packaging and the courier label" },
    { id: "d3", text: "Unboxing video, if you recorded one" },
  ],
  notDelivered: [
    { id: "n1", text: "Screenshots of the tracking page and the delivery status" },
    { id: "n2", text: "Proof of your delivery address in the order" },
    { id: "n3", text: "Details of any delivery calls or messages (date and time)" },
  ],
  refund: [
    { id: "r1", text: "Screenshot of the refund status in the app or website" },
    { id: "r2", text: "Return or pickup confirmation and the date it was completed" },
    { id: "r3", text: "Bank statement showing that the refund has not arrived" },
    { id: "r4", text: "The refund timeline promised in the app or in emails" },
  ],
  wrongItem: [
    { id: "w1", text: "Photos of the item you received, with its label or barcode" },
    { id: "w2", text: "Screenshot of what you actually ordered" },
    { id: "w3", text: "Return or exchange request, if you made one" },
  ],
  misleading: [
    { id: "m1", text: "Dated screenshots of the claims in the listing, ads or banners" },
    { id: "m2", text: "Photos or videos showing how the real product differs" },
    { id: "m3", text: "Reviews or messages that mention the same problem (optional)" },
  ],
};

export function getChecklist(type) {
  return { common: COMMON, specific: SPECIFIC[type] || [] };
}