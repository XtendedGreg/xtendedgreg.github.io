---
title: "Driving a Waveshare 1.8-inch LCD with Raspberry Pi Pico & MicroPython"
description: "Build a Wi-Fi controlled dual-channel PWM LED dimmer on a Raspberry Pi Pico W with live brightness and IP status rendered on a Waveshare 1.8-inch ST7735 LCD."
pubDate: 2023-09-04
topic: hardware-and-maker
tags: ["raspberry-pi-pico", "micropython", "waveshare", "lcd", "pwm", "wifi", "iot"]
type: project-guide
difficulty: beginner
sourceType: github-repo
youtubeId: _juNqczYsiI
githubRepo: XtendedGreg/Raspberry-Pi-Pico-and-Waveshare-1.8-inch-LCD
hardware: ["Raspberry Pi Pico W", "Waveshare 1.8-inch LCD Module (160×128)", "2× LEDs / Dimmer Channels"]
---

Combine a **Raspberry Pi Pico W** with a **Waveshare 1.8-inch LCD** (`160×128` SPI display) to build a standalone Wi-Fi dual-channel LED dimmer. A built-in HTTP server accepts brightness values (`0–100%`), persists targets to flash (`led1.txt`, `led2.txt`), smoothly ramps PWM duty cycles using a non-blocking timer, and updates the color screen with the device IP address and live percentages.

## Pin Assignments & Files

- **`PicoLCD1d8.py`** — Waveshare 1.8-inch LCD driver (`LCD_1inch8`).
- **`secrets.py`** — defines `WIFI_SSID` and `WIFI_PASSWORD` (keep private and customize before uploading).
- **`main.py`** — connects to Wi-Fi, runs the port `80` web server, handles PWM fading, persists settings, and refreshes the LCD.

| Signal | Pico W Pin | Purpose |
| :--- | :--- | :--- |
| `LED1_PIN` | `GP0` | PWM output channel 1 (`1 kHz`, `duty_u16`) |
| `LED2_PIN` | `GP1` | PWM output channel 2 (`1 kHz`, `duty_u16`) |

## How the Firmware Works

1. **Wi-Fi connection:** Connects in station mode (`network.WLAN(network.STA_IF)`) using credentials from `secrets.py` and retries until connected.
2. **Smooth non-blocking fading:** A `machine.Timer` fires `fade_led()` every `10 ms`, stepping each channel's `duty_u16` by `200` toward the saved target in `led1.txt` / `led2.txt` (scaled `0..65025`).
3. **Live LCD dashboard (`update_lcd()`):** Renders three color-coded horizontal bars across the `160×128` screen:
   - **Black header:** `IP: <address>`
   - **Blue block:** `LED1: <pct>%`
   - **Green block:** `LED2: <pct>%`
4. **Embedded web control (`/` and `/set_led`):** Serves a lightweight HTML form letting you submit `brightness1` or `brightness2` (`0–100`) over port `80`.

```python
# Core PWM initialization from main.py
LED1_PIN = Pin(0, Pin.OUT)
LED2_PIN = Pin(1, Pin.OUT)
led1 = PWM(LED1_PIN)
led2 = PWM(LED2_PIN)
led1.freq(1000)
led2.freq(1000)
```

## Setup Steps

1. Flash MicroPython onto your Raspberry Pi Pico W.
2. Update `secrets.py` with your `WIFI_SSID` and `WIFI_PASSWORD`.
3. Upload `PicoLCD1d8.py`, `secrets.py`, and `main.py` to the Pico W via Thonny or `mpremote`.
4. Power up the board—read its IP address directly off the top black bar of the Waveshare LCD and browse to `http://<IP>/` to dim either channel.
