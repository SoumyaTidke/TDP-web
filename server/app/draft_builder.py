from datetime import date

ISSUE = {
    "damaged": "damaged or defective product",
    "notDelivered": "product not delivered",
    "refund": "refund denied or delayed",
    "wrongItem": "wrong item received",
    "misleading": "misleading product listing",
}


def _fmt(value):
    if not value:
        return "[Purchase date]"
    return date.fromisoformat(value).strftime("%d %B %Y")


def _relief(dispute_type, money):
    if dispute_type == "damaged":
        return f"Repair or replacement of the product, or a full refund of {money}."
    if dispute_type == "notDelivered":
        return (
            f"Delivery of the product at the earliest, or a full refund of {money} "
            "if it cannot be delivered."
        )
    if dispute_type == "refund":
        return (
            f"An immediate refund of {money} to my original payment method, "
            "along with a written reason for the delay."
        )
    if dispute_type == "wrongItem":
        return (
            "Pickup of the wrong item and an exchange for the correct item, "
            f"or a full refund of {money}."
        )
    if dispute_type == "misleading":
        return f"A full refund of {money} and correction of the misleading listing."
    return f"A suitable remedy, such as repair, replacement or a full refund of {money}."


def build_draft(d):
    """d = cleaned data from validate_draft_input()."""
    platform = d["platform"] or "[Platform name]"
    name = d["name"] or "[Your name]"
    order_id = d["orderId"] or "[Order ID]"
    amount = d["amount"]
    amount_text = f"₹{amount}" if amount else "[Amount paid]"
    money = f"₹{amount}" if amount else "the full amount paid"
    issue = ISSUE.get(d["disputeType"], "problem with my order")
    today = date.today().strftime("%d %B %Y")

    subject = f"Complaint regarding {issue}, Order ID {order_id}"
    relief = _relief(d["disputeType"], money)

    paragraphs = [
        f"To,\nThe Grievance Officer,\n{platform}",
        f"Dear Sir/Madam,\nI am writing to complain about the following order placed on {platform}.",
        (
            "Purchase details:\n"
            f"- Order ID: {order_id}\n"
            f"- Purchase date: {_fmt(d['purchaseDate'])}\n"
            f"- Amount paid: {amount_text}"
        ),
        f"Problem:\n{d['description']}",
        f"Relief requested:\n{relief}",
        "I request you to resolve this complaint within 15 days of receiving it, "
        "and to confirm the resolution to me in writing.",
        "This complaint is made under the Consumer Protection Act, 2019 and the "
        "Consumer Protection (E-Commerce) Rules, 2020. If it is not resolved, I may "
        "approach the National Consumer Helpline (1915) and the Consumer Commission.",
        f"Yours faithfully,\n{name}\n{today}",
    ]

    return {
        "subject": subject,
        "problem": d["description"],
        "relief": relief,
        "text": f"Subject: {subject}\n\n" + "\n\n".join(paragraphs),
        "preview": f"Subject: {subject}\n\n" + "\n\n".join(paragraphs[:3]),
    }
