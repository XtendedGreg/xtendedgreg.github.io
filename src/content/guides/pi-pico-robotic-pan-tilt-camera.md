---
title: "Building a Robotic Pan-Tilt Camera Rig with Raspberry Pi Pico & Quadrature Encoder"
description: "Follow the 4-part live build, hardware revision (H-bridge + I2C current sensing), servo teardown, speed ramping, and PIO quadrature encoder reader in MicroPython on Raspberry Pi Pico."
pubDate: 2024-01-21
updatedDate: 2024-07-08
topic: hardware-and-maker
tags: ["raspberry-pi-pico", "robotics", "pan-tilt", "servo", "h-bridge", "quadrature-encoder", "micropython", "pio"]
type: project-guide
difficulty: advanced
sourceType: video-guide
youtubeId: Wr-uipfGNzY
relatedVideos:
  - id: oXdZTKddsfo
    title: "Part 2: Problems & Some Code"
  - id: Ywxf5k2aEPg
    title: "Part 3: Hardware Revision (H-Bridge & I2C Current Sensor)"
  - id: bBzli1YWGFY
    title: "Part 4: Full Servo Teardown & Speed Ramping"
  - id: jklc2Aq9-1E
    title: "Reading Quadrature Encoder with Raspberry Pi Pico"
githubGist: https://gist.github.com/XtendedGreg/83f1c23f43f8bda27ad761195160fbdd
hardware: ["Raspberry Pi Pico", "Pan-Tilt Servo Mechanism", "H-Bridge Motor Driver", "I2C Current Sensor", "Joystick", "Quadrature Motor Encoder"]
---

Building smooth, repeatable robotic camera motion looks simple on paper—until hobby servos jitter, overshoot, draw stall current, or short out. This guide consolidates the entire **4-part pan-tilt build** plus the follow-up **RP2040 PIO quadrature encoder** deep dive into one engineering reference.

## Project Progression (Parts 1–4)

1. **Part 1 — Physical Build (`Wr-uipfGNzY`):** Mechanical assembly of the pan-tilt bracket, servos, joystick, and Raspberry Pi Pico controller.
2. **Part 2 — Problems & Initial Code (`oXdZTKddsfo`):** Writing initial MicroPython drive code, discovering jerky movement/control limits, and opening up a servo to inspect how its internal electronics behave.
3. **Part 3 — Hardware Revision (`Ywxf5k2aEPg`):** Replacing stock servo electronics with an **H-bridge motor driver** plus an **I2C current sensor** so the Pico can detect **motor stall conditions** and protect both the motor and driver board.
4. **Part 4 — Full Servo Teardown & Speed Ramping (`bBzli1YWGFY`):** Diagnosing a shorted servo internally, then implementing **speed ramping** on the remaining axis to eliminate target overshoot under joystick control.

## High-Speed Quadrature Encoder Reading (RP2040 PIO)

To measure shaft direction, speed, and stall conditions accurately without missing pulses, the follow-up build uses the Pico's **Programmable I/O (PIO)** state machine alongside MicroPython's `@micropython.viper` decorator (adapted from Peter Hinch's `encoder_rp2.py` in the [companion Gist](https://gist.github.com/XtendedGreg/83f1c23f43f8bda27ad761195160fbdd)):

```python
from machine import Pin
from array import array
import rp2, time

def make_isr(pos):
    old_x = array('i', (0,))
    @micropython.viper
    def isr(sm):
        i = ptr32(pos)
        p = ptr32(old_x)
        while sm.rx_fifo():
            v: int = int(sm.get()) & 3
            x: int = v & 1
            y: int = v >> 1
            s: int = 1 if (x ^ y) else -1
            i[0] = i[0] + (s if (x ^ p[0]) else (0 - s))
            p[0] = x
    return isr

class Encoder:
    def __init__(self, sm_no, base_pin, scale=1):
        self.scale = scale
        self._pos = array("i", (0,))
        self.sm = rp2.StateMachine(sm_no, self.pio_quadrature, in_base=base_pin)
        self.sm.irq(make_isr(self._pos))
        self.sm.exec("set(y, 99)")
        self.sm.active(1)

    @rp2.asm_pio()
    def pio_quadrature(in_init=rp2.PIO.IN_LOW):
        wrap_target()
        label("again")
        in_(pins, 2)
        mov(x, isr)
        jmp(x_not_y, "push_data")
        mov(isr, null)
        jmp("again")
        label("push_data")
        push()
        irq(block, rel(0))
        mov(y, x)
        wrap()

    def value(self):
        return self._pos[0]

e = Encoder(0, Pin(3))  # Reads consecutive pins GP3 and GP4
last = e.value()
while True:
    time.sleep(1)
    delta = e.value() - last
    last = e.value()
    direction = "+" if delta > 0 else ("-" if delta < 0 else "stopped")
    print("Speed:", abs(delta), "Direction:", direction, f"({last})")
```

## Key Engineering Lessons

- **Never drive raw motors blind:** Pairing an H-bridge with current sensing or an encoder lets firmware detect stalls immediately before letting out the magic smoke.
- **Offload pulse counting to PIO:** Software pin interrupts drop steps at high RPM; RP2040 PIO hardware state machines keep transitions crisp and deterministic.
- **Ramp acceleration:** Smooth velocity ramping prevents sudden gear shock and camera overshoot during moves.
