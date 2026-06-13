import win32com.client
import pythoncom
from datetime import datetime

from email_collector import collect_email
from sender import send_log


class OutlookEventHandler:

    def OnItemSend(self, item, cancel):
        try:
            sender = item.SenderEmailAddress
            receiver = item.To
            subject = item.Subject
            body = item.Body[:5000]  # prevent extremely large payloads

            # Create base email log
            email_log = collect_email(sender, receiver, subject, body)

            # Minimal enrichment (ML service will handle risk analysis)
            email_log.update({
                "channel": "Outlook",
                "direction": "outbound",
                "content_preview": body[:200]
            })
    
            send_log(email_log)

            print("[AGENT] Email captured and sent to backend")

        except Exception as e:
            print("[AGENT ERROR]", e)


def start_outlook_listener():
    print("[AGENT] Listening for outgoing Outlook emails...")

    outlook = win32com.client.DispatchWithEvents(
        "Outlook.Application", OutlookEventHandler
    )

    while True:
        pythoncom.PumpWaitingMessages()


if __name__ == "__main__":
    start_outlook_listener()