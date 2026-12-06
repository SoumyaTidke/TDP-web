import re
from datetime import date

DISPUTE_TYPES = ("damaged", "notDelivered", "refund", "wrongItem", "misleading")
STATUSES = ("Draft", "Sent", "Escalated", "Resolved")
AMOUNT_RE = re.compile(r"^\d{0,9}(\.\d{1,2})?$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def text_field(payload, key, max_len, errors, required=False, min_len=0):
    value = payload.get(key)
    if value is None:
        value = ""
    if not isinstance(value, str):
        errors[key] = "Must be text"
        return ""
    value = value.strip()
    if not value:
        if required:
            errors[key] = "Required"
    elif len(value) < min_len:
        errors[key] = f"Must be at least {min_len} characters"
    elif len(value) > max_len:
        errors[key] = f"Must be at most {max_len} characters"
    return value


def _order_fields(payload, errors):
    dispute_type = payload.get("disputeType")
    valid_type = isinstance(dispute_type, str) and dispute_type in DISPUTE_TYPES
    if not valid_type:
        errors["disputeType"] = "Choose a valid type of problem"

    clean = {
        "disputeType": dispute_type if valid_type else "",
        "platform": text_field(payload, "platform", 60, errors, required=True),
        "orderId": text_field(payload, "orderId", 60, errors),
        "name": text_field(payload, "name", 80, errors),
    }

    amount = text_field(payload, "amount", 12, errors)
    if amount and "amount" not in errors and not AMOUNT_RE.match(amount):
        errors["amount"] = "Enter a valid amount, for example 1499 or 1499.50"
    clean["amount"] = amount

    purchase_date = text_field(payload, "purchaseDate", 10, errors)
    if purchase_date and "purchaseDate" not in errors:
        try:
            if date.fromisoformat(purchase_date) > date.today():
                errors["purchaseDate"] = "Purchase date cannot be in the future"
        except ValueError:
            errors["purchaseDate"] = "Use the format YYYY-MM-DD"
    clean["purchaseDate"] = purchase_date
    return clean


def validate_draft_input(payload):
    errors = {}
    clean = _order_fields(payload, errors)
    clean["description"] = text_field(
        payload, "description", 2000, errors, required=True, min_len=10
    )
    return clean, errors


def validate_case_input(payload):
    errors = {}
    clean = _order_fields(payload, errors)
    return clean, errors