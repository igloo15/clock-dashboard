export interface RuntimeConfig { mqttUrl: string; mqttTempTopic: string; mqttHumidityTopic: string; }
const defaults: RuntimeConfig = { mqttUrl: 'ws://mqtt.igloo15:4503', mqttTempTopic: 'office/temp', mqttHumidityTopic: 'office/humidity' };
export async function loadRuntimeConfig(): Promise<RuntimeConfig> {
    try {
        const response = await fetch('/config.json', { cache: 'no-cache' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json() as Partial<RuntimeConfig>;
        return { mqttUrl: data.mqttUrl || import.meta.env.VITE_MQTT_URL || defaults.mqttUrl, mqttTempTopic: data.mqttTempTopic || import.meta.env.VITE_MQTT_TEMP_TOPIC || defaults.mqttTempTopic, mqttHumidityTopic: data.mqttHumidityTopic || import.meta.env.VITE_MQTT_HUMIDITY_TOPIC || defaults.mqttHumidityTopic };
    } catch (error) {
        console.warn('[Config] Failed to load /config.json; using environment/default settings', error);
        return { mqttUrl: import.meta.env.VITE_MQTT_URL || defaults.mqttUrl, mqttTempTopic: import.meta.env.VITE_MQTT_TEMP_TOPIC || defaults.mqttTempTopic, mqttHumidityTopic: import.meta.env.VITE_MQTT_HUMIDITY_TOPIC || defaults.mqttHumidityTopic };
    }
}
