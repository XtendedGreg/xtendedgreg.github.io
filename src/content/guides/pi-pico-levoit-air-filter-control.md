---
title: "Smart Air Filter Controller with Raspberry Pi Pico & PSU Repair Notes"
description: "Retrofit a Levoit air filter with a Raspberry Pi Pico W providing local potentiometer speed control, 1 kHz PWM motor drive, and a Wi-Fi Override/Manual/Off web UI."
pubDate: 2024-01-07
topic: hardware-and-maker
tags: ["raspberry-pi-pico", "micropython", "pwm", "repair", "air-filter", "iot", "home-automation"]
type: project-guide
difficulty: intermediate
sourceType: github-repo
youtubeId: wjmLDNN_01Y
githubRepo: XtendedGreg/pi-pico-for-air-filter-control
hardware: ["Raspberry Pi Pico W", "Levoit Air Filter", "Potentiometer (Analog Speed Input)"]
---

When a smart appliance's control board or power supply gives out, you don't have to trash the hardware. In the companion livestream, we diagnose and repair the Levoit air filter's power supply and retrofit fan control with a **Raspberry Pi Pico W** running MicroPython—giving you both a physical knob for local speed adjustments and a dead-simple local web interface for remote overrides.

## Pinout (from `main.py`)

| Function | Pico W Pin | Details |
| :--- | :--- | :--- |
| **Motor PWM Output** | `GP17` | `machine.PWM` at `1 kHz`, duty cycle `0..65535` |
| **Speed Potentiometer** | `GP26` | `machine.ADC` read via `read_u16()`, mapped `0..100%` |

## Operating Modes & Web Endpoints

The Pico W binds a lightweight socket HTTP server on port `80` exposing three operating modes:

- **`GET /manual`** — Enables **Manual** mode. A periodic `1000 ms` `machine.Timer` polls `GP26`, maps the potentiometer reading to `0–100%`, and updates the PWM duty cycle automatically.
- **`GET /override`** — Forces **Override** mode at `override_value` (`100%` by default), ignoring the physical potentiometer until switched back.
- **`GET /off`** — Sets **Off** mode and drives PWM duty cycle to `0`.

```python
PWM_PIN = machine.Pin(17, machine.Pin.OUT)
POTENTIOMETER_PIN = machine.ADC(machine.Pin(26))

pwm_motor = machine.PWM(PWM_PIN)
pwm_motor.freq(1000)  # 1 kHz PWM for motor control

def read_potentiometer_percent():
    return int((POTENTIOMETER_PIN.read_u16() / 65535) * 100)
```

## Setup & Deployment

1. Flash MicroPython onto the Raspberry Pi Pico W.
2. Create or update `secrets.py` with `WIFI_SSID` and `WIFI_PASSWORD`.
3. Upload `secrets.py` and `main.py` from [XtendedGreg/pi-pico-for-air-filter-control](https://github.com/XtendedGreg/pi-pico-for-air-filter-control) to the Pico W.
4. Check the serial console on boot for the assigned IP address, then browse to `http://<IP>/` to toggle between **Manual**, **Override**, and **Power Off**.

> **Safety & Resilience Notes:** Always verify mains isolation and power-supply output voltages before connecting a microcontroller to an appliance chassis. The firmware wraps its main HTTP loop in a `try/except` block that calls `machine.reset()` after a 1-second pause so unexpected socket errors recover automatically.
