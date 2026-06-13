# ml_service/main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import threading
import json

from kafka import KafkaConsumer

from dashboard import analyze_dashboard
from useractivity import analyze_user_activity
from intent_analysis import analyze_email_event   # ✅ single entry point

# -------------------------------------------------
# FastAPI App
# -------------------------------------------------
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("🧠 ML Service started | Intent logic centralized")

# -------------------------------------------------
# Kafka Consumer Logic (Phase 3)
# -------------------------------------------------
def kafka_email_consumer():
    KAFKA_TOPIC = "user-activity"
    KAFKA_BROKER = "localhost:9092"

    consumer = KafkaConsumer(
        KAFKA_TOPIC,
        bootstrap_servers=KAFKA_BROKER,
        value_deserializer=lambda x: json.loads(x.decode("utf-8")),
        auto_offset_reset="latest",
        group_id="hawkeye-intent-group",
    )

    print("🦅 Kafka Email Consumer started (Intent Analysis)...")

    for message in consumer:
        event = message.value

        # Process only email logs
        if event.get("log_type") != "email":
            continue

        # 🔥 SEND FULL EMAIL EVENT
        email_payload = dict(event)


        # 🔥 ALL intelligence happens here
        enriched_event = analyze_email_event(email_payload)

        # Phase 3 output (Phase 4 will store / expose)
        print("⚠️ Intent Analysis Result:")
        print(enriched_event)

# -------------------------------------------------
# Start Kafka Consumer in Background
# -------------------------------------------------
@app.on_event("startup")
def start_kafka_thread():
    thread = threading.Thread(
        target=kafka_email_consumer,
        daemon=True
    )
    thread.start()

# -------------------------------------------------
# API Routes (UNCHANGED)
# -------------------------------------------------
@app.get("/")
def home():
    return {"message": "ML Microservice is running successfully"}

@app.get("/analyze/dashboard")
def dashboard_analysis():
    return analyze_dashboard()

@app.get("/analyze/useractivity")
def user_activity():
    return analyze_user_activity()
