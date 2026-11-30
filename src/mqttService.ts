// mqttService.ts
// Handles MQTT connection and subscriptions for temperature and humidity
import mqtt from 'mqtt';

export type MqttDataCallback = (data: { temp?: number; humidity?: number }) => void;

let client: mqtt.MqttClient | null = null;

export function connectMqtt(brokerUrl: string, topics: { temp: string; humidity: string }, onData: MqttDataCallback) {
    if (client) return; // Prevent multiple connections
    client = mqtt.connect(brokerUrl);

    client.on('connect', () => {
        client?.subscribe([topics.temp, topics.humidity]);
    });

    client.on('message', (topic, message) => {
        const value = parseFloat(message.toString());
        if (topic === topics.temp) {
            onData({ temp: value });
        } else if (topic === topics.humidity) {
            onData({ humidity: value });
        }
    });
}

export function disconnectMqtt() {
    if (client) {
        client.end();
        client = null;
    }
}
