const { Kafka } = require("kafkajs");

const kafka = new Kafka({
  clientId: "hawkeye-backend",
  brokers: ["localhost:9092"],
});

const producer = kafka.producer();

const connectProducer = async () => {
  await producer.connect();
  console.log("✅ Kafka Producer connected");
};

const sendToKafka = async (log) => {
  await producer.send({
    topic: "user-activity",
    messages: [
      {
        value: JSON.stringify(log),
      },
    ],
  });


};

console.log("********************************************");

module.exports = { connectProducer, sendToKafka };
