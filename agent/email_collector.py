from datetime import datetime
from config import COMPANY_DOMAIN

def collect_email(sender, receiver, subject, body):
    return {
        "log_type": "email",
        "sender": sender,
        "receiver": receiver,
        "receiver_domain": receiver.split("@")[-1],
        "subject": subject,
        "body": body,
        "internal_to_external": not receiver.endswith(COMPANY_DOMAIN),
        "timestamp": datetime.utcnow().isoformat()
    }
