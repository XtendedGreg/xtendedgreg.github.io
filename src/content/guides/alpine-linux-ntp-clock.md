---
title: "Building a Precision NTP Network Clock with Raspberry Pi and Alpine Linux"
description: "Build a low-maintenance, NTP-synchronized digital wall clock on Alpine Linux and Raspberry Pi with automatic sunrise/sunset night dimming via Python's astral library."
pubDate: 2023-06-27
topic: alpine-linux
tags: ["alpine-linux", "ntp", "clock", "raspberry-pi", "python", "astral", "lbu"]
type: project-guide
difficulty: beginner
sourceType: github-repo
youtubeId: HuaH8NzWg48
githubRepo: XtendedGreg/ntp-clock
hardware: ["Raspberry Pi", "HDMI Display / Monitor", "MicroSD Card (Alpine Linux)"]
---

Repurpose a Raspberry Pi and any spare HDMI monitor into a self-healing, NTP-synchronized studio or broadcast clock powered by **Alpine Linux**. Because it runs diskless out of RAM, it shrugs off sudden power cuts, and it uses Python's **`astral`** library locally to calculate sunrise and sunset for automatic night-time dimming.

## Features

- Automatically syncs system time over NTP on boot and adjusts for your configured timezone.
- Computes local sunrise and sunset on-device using `astral` (no external weather API required) and shifts clock digits to a darker color after sunset to prevent eye strain.
- Idempotent installer script (`ntp-clock-install.sh`)—re-run it anytime to update or restore defaults.

## Prerequisites

Start with a working base installation of Alpine Linux on Raspberry Pi with internet access and `lbu` configured (see [Installation of Alpine Linux on Raspberry Pi](/guides/alpine-pi-01-installation-diskless-and-disk/)).

## Installation

Download the repository archive, extract it, and execute `ntp-clock-install.sh`:

```sh
wget -O NTP-Clock.zip https://github.com/XtendedGreg/ntp-clock/archive/refs/heads/main.zip
unzip NTP-Clock.zip
cd ntp-clock-main
chmod +x ntp-clock-install.sh
./ntp-clock-install.sh
```

## Configure Timezone & Coordinates

Edit `/etc/ntp-clock/ntp-clock.conf`:

```sh
vi /etc/ntp-clock/ntp-clock.conf
```

Update:
- **Timezone** (e.g., `America/New_York`)
- **City** and **Region**
- **Latitude** and **Longitude** (used by `astral` for sunrise/sunset calculations)

Save and quit (`Esc`, then `:wq`, `Enter`).

## Start, Verify & Persist

Restart the OpenRC service to pick up your configuration:

```sh
/etc/init.d/ntp-clock restart
```

Once the clock renders properly with the correct local time, save the configuration so it survives reboots and restart the Pi:

```sh
lbu commit -d
reboot
```

## Repository Contents

The [XtendedGreg/ntp-clock](https://github.com/XtendedGreg/ntp-clock) repository includes:
- `ntp-clock-install.sh` — automated installer script
- `root/bin/ntp-clock` & `root/bin/ntp_clock_numbers.py` — display runner and digit renderer
- `root/etc/init.d/ntp-clock` — OpenRC startup script
- `root/etc/ntp-clock/ntp-clock.conf` — configuration template
- `root/root/example_usercfg.txt` — example Raspberry Pi display configuration
