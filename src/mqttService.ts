// mqttService.ts
// Handles MQTT connection and subscriptions for temperature and humidity
import mqtt from 'mqtt';

export type MqttDataCallback = (data: { temp?: number; humidity?: number }) => void;

let client: mqtt.MqttClient | null = null;

export function connectMqtt(brokerUrl: string, topics: { temp: string; humidity: string }, onData: MqttDataCallback) {
    if (client) return; // Prevent multiple connections
    client = mqtt.connect(brokerUrl);

    client.on('connect', () => {
        client?.subscribe([topics.temp, topics.humidity], (error) => {
            if (error) console.error('MQTT subscription failed:', error);
        });
    });

    client.on('error', (error) => console.error('MQTT connection error:', error));
    client.on('close', () => { client = null; });

    client.on('message', (topic, message) => {
        const value = parseFloat(message.toString());
        if (!Number.isFinite(value)) return;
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
