/*
 * Gravity Meter - ESP32 Firmware
 * 
 * Logic:
 * 1. Connects to WiFi
 * 2. Connects to Node.js Server via Socket.io
 * 3. Reads Soil Moisture (Analog Pin)
 * 4. Listens for 'control-pump' event
 * 5. Controls Pump/LED (Digital Pin)
 *
 * Libraries required:
 * - WiFi.h (Built-in)
 * - SocketIoClient.h (Install via Library Manager: "Socket.io Client" by Markus Sattler)
 */

#include <WiFi.h>
#include <SocketIoClient.h>

// --- CONFIGURATION ---
const char* ssid     = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
char host[] = "192.168.1.100"; // REPLACE WITH YOUR SERVER IP (Local Computer IP)
int port = 3000;

// --- PIN ASSIGNMENTS ---
const int PIN_SOIL_SENSOR = 34; // Analog Input
const int PIN_PUMP        = 2;  // Built-in LED or Pump Relay

// --- GLOBALS ---
SocketIoClient socket;
unsigned long lastSend = 0;
int moistureLevel = 50; // Simulated start
bool pumpState = false;

void event_connect(const char * payload, size_t length) {
    Serial.println("Connected to Server!");
    // Identify ourselves if needed
    socket.emit("identify", "\"ESP32\"");
}

void event_pump(const char * payload, size_t length) {
    Serial.printf("Got pump command: %s\n", payload);
    
    // Payload might be JSON like {"state":"ON"} or just raw string depending on server emit
    // For simplicity, we just check if it contains "ON"
    String msg = String(payload);
    if(msg.indexOf("ON") >= 0) {
        digitalWrite(PIN_PUMP, HIGH); // Turn ON
        pumpState = true;
        Serial.println("Pump ON - Restoring Gravity!");
    } else {
        digitalWrite(PIN_PUMP, LOW);  // Turn OFF
        pumpState = false;
        Serial.println("Pump OFF");
    }
}

void setup() {
    Serial.begin(115200);
    pinMode(PIN_PUMP, OUTPUT);
    digitalWrite(PIN_PUMP, LOW);

    // WiFi
    Serial.print("Connecting to WiFi");
    WiFi.begin(ssid, password);
    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }
    Serial.println("\nWiFi Connected.");
    Serial.print("IP: "); Serial.println(WiFi.localIP());

    // Socket.io
    // socket.begin(host, port, "/socket.io/?transport=websocket");
    // Note: Library syntax may vary. Common one:
    socket.on("connect", event_connect);
    socket.on("control-pump", event_pump);
    
    socket.begin(host, port);
}

void loop() {
    socket.loop();

    // Read Sensor & Send Data periodically (e.g., every 1s)
    if(millis() - lastSend > 1000) {
        lastSend = millis();
        
        // READ SENSOR
        // int rawValue = analogRead(PIN_SOIL_SENSOR);
        // int percent = map(rawValue, 4095, 0, 0, 100); // Inverse mapping (usually dry is high resistance)
        
        // SIMULATION FOR DEMO:
        // Use simulated moisture to match the "Gravity" logic if no sensor attached
        if(pumpState) {
            moistureLevel = min(moistureLevel + 5, 100); // Rising (Restoring Gravity)
        } else {
            moistureLevel = max(moistureLevel - 1, 0);   // Falling (Drying out)
        }

        // Create JSON payload
        String json = "{\"moisture\":";
        json += moistureLevel;
        json += "}";
        
        // Emit to server
        socket.emit("sensor-data", json.c_str());
        // Serial.println("Sent sensor data");
    }
}
