from datetime import date, timedelta

from .content_data import RIGHTS, RIGHTS_REVIEWED
from .extensions import db
from .models import ContentCard, ContentVersion

STALE_DAYS = 180  # a card not reviewed for this long is flagged "Review due"


def seed_content():
    """Copies the six rights into the database the first time the app starts."""
    count = db.session.execute(db.select(db.func.count(ContentCard.id))).scalar()
    if count > 0:
        return
    reviewed = date.fromisoformat(RIGHTS_REVIEWED)
    for r in RIGHTS:
        body = r["text"] + "\n\n" + r["example"]
        card = ContentCard(
            slug=r["id"],
            title=r["title"],
            body=body,
            reviewed_on=reviewed,
            status="published",
            current_version=1,
        )
        db.session.add(card)
        db.session.flush()
        db.session.add(
            ContentVersion(card_id=card.id, version=1, title=card.title, body=card.body)
        )
    db.session.commit()


def is_stale(card):
    if card.reviewed_on is None:
        return True
    return (date.today() - card.reviewed_on) > timedelta(days=STALE_DAYS)


def split_body(body):
    """First paragraph = the right. After a blank line = the example."""
    text, _, example = body.partition("\n\n")
    return text.strip(), example.strip()