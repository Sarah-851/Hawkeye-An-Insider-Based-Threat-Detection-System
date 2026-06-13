# agent/usb_agent.py

from usb_collector import start_usb_monitor

def main():
    print("[USB-AGENT] Starting USB monitoring agent...")
    start_usb_monitor()

if __name__ == "__main__":
    main()
