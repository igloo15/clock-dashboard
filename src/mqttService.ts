// mqttService.ts
// Handles MQTT connection and subscriptions for temperature and humidity
import mqtt from 'mqtt';

export type MqttDataCallback = (data: { temp?: number; humidity?: number }) => void;
export type MqttStatusCallback = (connected: boolean) => void;

const createClientId = () => {
    const suffix = typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
        : Math.random().toString(16).slice(2, 14);
    return `clock-dashboard-${suffix}`;
};

let client: mqtt.MqttClient | null = null;
let connectionGeneration = 0;

export function connectMqtt(brokerUrl: string, topics: { temp: string; humidity: string }, onData: MqttDataCallback, onStatus?: MqttStatusCallback) {
    if (client) return; // Prevent multiple connections
    const generation = ++connectionGeneration;
    const clientId = createClientId();
    console.info(`[MQTT] Connecting to ${brokerUrl} as ${clientId}`);
    const nextClient = mqtt.connect(brokerUrl, {
        clientId,
        clean: true,
    });
    client = nextClient;

    nextClient.on('connect', () => {
        if (generation !== connectionGeneration || client !== nextClient) return;
        onStatus?.(true);
        console.info(`[MQTT] Connected. Subscribing to ${topics.temp} and ${topics.humidity}`);
        nextClient.subscribe([topics.temp, topics.humidity], (error) => {
            if (generation !== connectionGeneration || client !== nextClient) return;
            if (error) {
                console.error('[MQTT] Subscription failed:', error);
                return;
            }
            console.info('[MQTT] Subscriptions active');
        });
    });

    nextClient.on('reconnect', () => {
        if (generation === connectionGeneration && client === nextClient) console.info('[MQTT] Reconnecting...');
    });
    nextClient.on('error', (error) => {
        if (generation === connectionGeneration && client === nextClient) console.error('[MQTT] Connection error:', error);
    });
    nextClient.on('close', () => {
        if (generation !== connectionGeneration || client !== nextClient) return;
        onStatus?.(false);
        console.warn('[MQTT] Connection closed');
        client = null;
    });

    nextClient.on('message', (topic, message) => {
        if (generation !== connectionGeneration || client !== nextClient) return;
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
        const activeClient = client;
        connectionGeneration += 1;
        client = null;
        activeClient.end();
    }
}
