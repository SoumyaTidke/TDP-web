import click

from .extensions import db
from .models import AuditLog, User


def register_cli(app):
    @app.cli.command("make-admin")
    @click.argument("email")
    @click.option("--role", default="admin", type=click.Choice(["admin", "reviewer", "user"]))
    def make_admin(email, role):
        """Give an existing account the admin or reviewer role."""
        user = db.session.execute(
            db.select(User).filter_by(email=email.strip().lower())
        ).scalar_one_or_none()
        if user is None:
            click.echo("No account with that email. Register on the website first.")
            return
        user.role = role
        db.session.add(
            AuditLog(user_id=user.id, action="role_changed", detail=f"set to {role} from the command line")
        )
        db.session.commit()
        click.echo(f"{user.email} is now: {role}")