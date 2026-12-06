
from .extensions import db
from .models import AnalyticsEvent

EVENT_NAMES = ("wizard_started", "draft_created", "registered", "case_created", "quiz_finished")
CLIENT_EVENTS = ("wizard_started", "quiz_finished")  # the only ones the browser may send


def track(name):
    """Anonymous: only the event name and the time are stored. No user id, no IP."""
    if name not in EVENT_NAMES:
        return
    try:
        db.session.add(AnalyticsEvent(name=name))
        db.session.commit()
    except Exception:
        db.session.rollback()  # analytics must never break a real request
