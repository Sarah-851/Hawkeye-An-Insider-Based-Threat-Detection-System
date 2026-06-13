# agent/usb_collector.py

import time
import os
from datetime import datetime
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler
import win32file
import win32con

from sender import send_usb_log
from config import EMPLOYEE_ID


# -----------------------------
# File Watcher
# -----------------------------
class USBFileHandler(FileSystemEventHandler):
    def __init__(self, session):
        self.session = session

    def on_created(self, event):
        if event.is_directory:
            return

        try:
            file_path = event.src_path
            size_kb = round(os.path.getsize(file_path) / 1024, 2)

            self.session["files"].append({
                "fileName": os.path.basename(file_path),
                "fileType": os.path.splitext(file_path)[1].replace(".", ""),
                "fileSizeKB": size_kb,
                "timestamp": datetime.utcnow().isoformat()
            })

            self.session["summary"]["fileCount"] += 1
            self.session["summary"]["totalSizeKB"] += size_kb

        except Exception:
            pass


# -----------------------------
# USB Detection (Windows)
# -----------------------------
def get_removable_drives():
    drives = []
    bitmask = win32file.GetLogicalDrives()
    for letter in range(26):
        if bitmask & (1 << letter):
            drive = f"{chr(65 + letter)}:\\"
            if win32file.GetDriveType(drive) == win32con.DRIVE_REMOVABLE:
                drives.append(drive)
    return drives


# -----------------------------
# Main USB Monitor
# -----------------------------
def start_usb_monitor():
    known_drives = set(get_removable_drives())

    print("[USB-AGENT] Waiting for USB insertion...")

    while True:
        time.sleep(2)
        current_drives = set(get_removable_drives())

        inserted = current_drives - known_drives
        removed = known_drives - current_drives

        # USB Inserted
        for drive in inserted:
            handle_usb_session(drive)

        known_drives = current_drives


def handle_usb_session(drive):
    print(f"[USB-AGENT] USB inserted: {drive}")

    session = {
        "eventType": "USB_TRANSFER",
        "employeeId": EMPLOYEE_ID,
        "usb": {
            "driveLetter": drive,
            "insertedAt": datetime.utcnow().isoformat()
        },
        "summary": {
            "fileCount": 0,
            "totalSizeKB": 0
        },
        "files": []
    }

    event_handler = USBFileHandler(session)
    observer = Observer()
    observer.schedule(event_handler, drive, recursive=True)
    observer.start()

    print("[USB-AGENT] Monitoring file transfers...")

    # 🔥 KEY PART: detect physical removal
    try:
        while True:
            time.sleep(1)
            current_drives = get_removable_drives()

            if drive not in current_drives:
                print("[USB-AGENT] USB physically removed")
                break

    finally:
        observer.stop()
        observer.join()

        session["usb"]["removedAt"] = datetime.utcnow().isoformat()

        if session["summary"]["fileCount"] > 0:
            print("[USB-AGENT] Session data:")
            print(session)
            send_usb_log(session)
        else:
            print("[USB-AGENT] USB removed, no files transferred")
