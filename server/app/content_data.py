# TODO-VERIFY: check the rights wording and the official links yourself before launch.
# In Stage 9 this content moves into the database so the admin can edit it.

RIGHTS_REVIEWED = "2026-12-05"

RIGHTS = [
    {"id": "r1", "title": "Right to safety", "text": "Protection against goods and services that are hazardous to life and property.", "example": "Example: a phone charger sold online that overheats and catches fire."},
    {"id": "r2", "title": "Right to be informed", "text": "The right to know the quality, quantity, potency, purity, standard and price of goods or services.", "example": "Example: a listing must clearly show the real size, material and total price."},
    {"id": "r3", "title": "Right to choose", "text": "The right, where possible, to access a variety of goods and services at competitive prices.", "example": "Example: you can compare prices and options from different sellers."},
    {"id": "r4", "title": "Right to be heard", "text": "The right to have your interests given due consideration at the appropriate forums.", "example": "Example: your complaint should be heard by the seller, the helpline or a Consumer Commission."},
    {"id": "r5", "title": "Right to seek redressal", "text": "The right to seek redressal against unfair or restrictive trade practices and unscrupulous exploitation.", "example": "Example: asking for a repair, replacement or refund when you get a faulty or wrong item."},
    {"id": "r6", "title": "Right to consumer awareness", "text": "The right to learn about your rights and the remedies available to you as a consumer.", "example": "Example: learning how to prepare a complaint, which is what this site is for."},
]

CHECKLIST_COMMON = [
    {"id": "c1", "text": "Order confirmation (screenshot or email) showing the Order ID"},
    {"id": "c2", "text": "Invoice or payment proof (bank or UPI statement)"},
    {"id": "c3", "text": "Chats, emails or ticket numbers from your talks with the seller or support"},
    {"id": "c4", "text": "Screenshot of the product listing as it looked when you ordered"},
]

CHECKLIST_SPECIFIC = {
    "damaged": [
        {"id": "d1", "text": "Clear photos or a video of the damage or defect, from several angles"},
        {"id": "d2", "text": "Photos of the outer packaging and the courier label"},
        {"id": "d3", "text": "Unboxing video, if you recorded one"},
    ],
    "notDelivered": [
        {"id": "n1", "text": "Screenshots of the tracking page and the delivery status"},
        {"id": "n2", "text": "Proof of your delivery address in the order"},
        {"id": "n3", "text": "Details of any delivery calls or messages (date and time)"},
    ],
    "refund": [
        {"id": "r1", "text": "Screenshot of the refund status in the app or website"},
        {"id": "r2", "text": "Return or pickup confirmation and the date it was completed"},
        {"id": "r3", "text": "Bank statement showing that the refund has not arrived"},
        {"id": "r4", "text": "The refund timeline promised in the app or in emails"},
    ],
    "wrongItem": [
        {"id": "w1", "text": "Photos of the item you received, with its label or barcode"},
        {"id": "w2", "text": "Screenshot of what you actually ordered"},
        {"id": "w3", "text": "Return or exchange request, if you made one"},
    ],
    "misleading": [
        {"id": "m1", "text": "Dated screenshots of the claims in the listing, ads or banners"},
        {"id": "m2", "text": "Photos or videos showing how the real product differs"},
        {"id": "m3", "text": "Reviews or messages that mention the same problem (optional)"},
    ],
}

CHANNELS = [
    {
        "id": "seller",
        "name": "Seller or platform",
        "url": None,
        "expect": "Under the E-Commerce Rules, 2020, a grievance officer should acknowledge a complaint within 48 hours and resolve it within one month. Check the platform's own page for the officer's details.",
    },
    {
        "id": "nch",
        "name": "National Consumer Helpline (1915)",
        "url": "https://consumerhelpline.gov.in",  # TODO-VERIFY
        "expect": "It tries to get the company to respond. It is not a court, and the result depends on the company.",
    },
    {
        "id": "ejagriti",
        "name": "e-Jagriti (Consumer Commission)",
        "url": "https://e-jagriti.gov.in",  # TODO-VERIFY
        "expect": "Prepare your documents and complaint first. A time limit applies (generally two years from when the problem arose), so check the official site.",
    },
]