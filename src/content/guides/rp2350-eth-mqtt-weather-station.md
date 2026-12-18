---
title: "Hardwired MQTT Weather Station with Waveshare RP2350-ETH"
description: "Build a reliable Ethernet-connected weather station using the Waveshare RP2350-ETH (CH9120), SHT31 temp/humidity sensor, anemometer, wind vane, and tipping-bucket rain gauge publishing JSON over MQTT."
pubDate: 2025-01-08
topic: raspberry-pi
tags: ["rp2350", "micropython", "mqtt", "weather-station", "ethernet", "iot", "sht31"]
type: project-guide
difficulty: intermediate
sourceType: github-repo
youtubeId: zeJZAfpyDag
githubRepo: XtendedGreg/RP2350-Weather-Station
hardware: ["Waveshare RP2350-ETH (CH9120 Ethernet)", "SHT31 Temp/Humidity Sensor (I2C)", "Tipping-Bucket Rain Gauge", "Anemometer (Wind Speed)", "Wind Vane (Analog)"]
featured: true
---

Wi-Fi weather stations are convenient until a signal drop leaves gaps in your telemetry. The **Waveshare RP2350-ETH** pairs the RP2350 microcontroller with a built-in **CH9120** hardwired Ethernet chip, making it ideal for an always-on outdoor station publishing temperature, humidity, wind speed/gust, wind direction, and rain rate over **MQTT**.

## Pinout & Hardware Mapping (from `Code/main.py`)

| Peripheral | RP2350-ETH Pin | Interface / Details |
| :--- | :--- | :--- |
| **Rain Gauge (tipping bucket)** | `GP2` | Digital `Pin.IN` with `IRQ_FALLING` (`15 ms` debounce, `0.2794 mm` / `0.01 in` per tip) |
| **Anemometer (wind speed)** | `GP3` | Digital `Pin.IN` with `IRQ_FALLING` (`0.9 m/s` per rotation/sec scaling) |
| **Wind Vane (direction)** | `GP26` | Analog `ADC` mapped `0..65535` → `0..359°` + configurable `VANE_OFFSET` |
| **SHT31 Sensor (SDA)** | `GP4` | `I2C(0)` at `400 kHz`, address `0x44` |
| **SHT31 Sensor (SCL)** | `GP5` | `I2C(0)` at `400 kHz`, address `0x44` |

## Software Architecture

The repository's `Code/` directory breaks the MicroPython firmware into clean, modular files:

- **`ch9120.py`** — driver for the onboard CH9120 Ethernet controller.
- **`config.py`** — network, MQTT broker, and topic configuration.
- **`sht31.py`** — I2C driver returning temperature and humidity from the SHT31 (`0x44`).
- **`mqtt_client.py`** — resilient MQTT connection handling, heartbeat checks, and publishing.
- **`ntp_mqtt.py`** — time synchronization over MQTT (`ntp/time` topic) so telemetry packets carry local timestamps.
- **`main.py`** — interrupt-driven sampling loop, debounce helper, rolling gust/rain-rate buffers, and JSON publisher.

## How the Sampling & Math Work

Key constants in `Code/main.py`:

```python
MQTT_TOPIC = "weather"
NTP_TOPIC = "ntp/time"
DEBOUNCE_TIME_MS = 15       # 15 ms software debounce
SAMPLE_PERIOD_MS = 6000     # Sample every 6 seconds
HEARTBEAT_PERIOD = 500      # Connection watchdog check (ms)
RAIN_RATE_MAX_LEN = 48      # 48 * 6 s = 288 s (4.8 min) rolling max window
RAIN_RATE_AVG_LEN = 10      # 10 * 6 s = 60 s rolling average window
```

1. **Interrupt counters:** Falling-edge ISRs count tipping-bucket clicks (`tips` + `last_tip_time` ring buffer) and anemometer revolutions (`rotations`) without blocking the main loop.
2. **Rain rate:** For each tip interval, calculates `3600.0 / interval * 0.2794` (0.01 in / 0.2794 mm per tip) and pushes values into rolling max/average buffers. Ten consecutive dry windows shift zeroes into the buffer so rain rate decays cleanly.
3. **Wind speed & direction:** Computes `rotations * 0.9 / (SAMPLE_PERIOD_MS / 1000)`, tracks a 120-sample gust window (`wind_speed_max`), reads the analog vane via `ADC`, adds `VANE_OFFSET`, and maps degrees into 8 compass headings (`N, NE, E, SE, S, SW, W, NW`).
4. **Resilient MQTT loop:** Checks `mqtt_client.check_connection()` on a heartbeat interval and drops back for reconnect if the broker disappears.

## Deployment Checklist

1. Flash MicroPython compatible with the Waveshare RP2350-ETH.
2. Edit `Code/config.py` with your static IP/DHCP settings, MQTT broker address, credentials, and `MQTT_TOPIC`.
3. Adjust `VANE_OFFSET` in `Code/main.py` once mounted so `0°` aligns accurately with true north.
4. Upload all 6 files from `Code/` (`ch9120.py`, `config.py`, `sht31.py`, `mqtt_client.py`, `ntp_mqtt.py`, `main.py`) to the RP2350-ETH root filesystem.
5. Monitor serial output on boot to confirm SHT31 readings and MQTT heartbeat packets flowing to your broker (ready to ingest into Home Assistant, Node-RED, or InfluxDB/Grafana).
