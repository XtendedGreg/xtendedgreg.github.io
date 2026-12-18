---
title: "Alpine Linux on Raspberry Pi: Hardware GPIO & 1-Wire Temperature Sensors"
description: "Control LEDs and read buttons on Alpine Linux using both Python (RPi.GPIO) and command-line libgpiod, plus read DS18B20 1-Wire temperature sensors in Python and Bash."
pubDate: 2024-03-17
updatedDate: 2024-04-07
topic: alpine-linux
tags: ["alpine-linux", "gpio", "libgpiod", "1-wire", "ds18b20", "python", "raspberry-pi", "sensors"]
type: tutorial-series
difficulty: intermediate
sourceType: video-guide
youtubeId: x7ldPdqMgC8
relatedVideos:
  - id: INry4gqbZ10
    title: "Alpine Linux on Raspberry Pi Basics: Using 1-Wire Sensors"
hardware: ["Raspberry Pi", "LED + Resistor", "Pushbutton", "DS18B20 1-Wire Temperature Sensor"]
series:
  id: alpine-pi-basics
  title: "Alpine Linux on Raspberry Pi Basics"
  part: 5
  total: 6
---

Embedded Linux isn't just about networking—you can toggle LEDs, monitor buttons, and poll environmental sensors directly from Alpine Linux using either Python or lightweight CLI tools (`libgpiod`).

## 1. GPIO Control in Python (`py3-rpigpio`)

Install the Python GPIO library:

```sh
apk add py3-rpigpio
python
```

Interactive test toggling an LED on **BCM 17** and reading a pushbutton (with internal pull-up) on **BCM 14**:

```python
import RPi.GPIO as GPIO
import time

GPIO.setmode(GPIO.BCM)

LED_PIN = 17
GPIO.setup(LED_PIN, GPIO.OUT)

BUTTON_PIN = 14
GPIO.setup(BUTTON_PIN, GPIO.IN, pull_up_down=GPIO.PUD_UP)

# Control LED
GPIO.output(LED_PIN, GPIO.HIGH)  # On
time.sleep(1)
GPIO.output(LED_PIN, GPIO.LOW)   # Off

# Read button (0 when pressed to GND, 1 when idle)
print("Button state:", GPIO.input(BUTTON_PIN))

# Clean up when finished
GPIO.cleanup()
```

Exit the Python interpreter with `Ctrl+D`.

## 2. GPIO Control from the Command Line (`libgpiod`)

Prefer shell scripts over Python? Install `libgpiod` for direct character-device access without deprecated sysfs paths:

```sh
apk add libgpiod

# Inspect chip & line mapping
gpioinfo

# Drive GPIO 17 high (on) / low (off)
gpioset 0 17=1
gpioset 0 17=0

# Watch input events on GPIO 14
gpiomon 0 14
```

## 3. Reading DS18B20 1-Wire Temperature Sensors

The **1-Wire** bus requires only a single data pin (plus power, ground, and a pull-up resistor) and supports chaining multiple **DS18B20** probes.

1. Enable the 1-Wire overlay in `/media/mmcblk0p1/usercfg.txt` (`dtoverlay=w1-gpio`) and reboot.
2. Locate your sensor's unique `28-*` ID under `/sys/bus/w1/devices/`.
3. Read `/sys/bus/w1/devices/28-XXXXXXXXXXXX/w1_slave` from either **Bash** or **Python**: look for `YES` on the CRC check line, then divide the `t=<millidegrees>` value by `1000` to obtain Celsius.

Remember to save `/etc` and kernel module changes with `lbu commit -d` on diskless installs!
