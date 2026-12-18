---
title: "Custom External Sound Card Audio Recorder on Raspberry Pi & Alpine Linux"
description: "Build a dedicated headless stereo WAV audio recorder on Raspberry Pi and Alpine Linux using arecord, OpenRC watcher services, and a lightweight PHP web interface."
pubDate: 2024-05-20
topic: raspberry-pi
tags: ["raspberry-pi", "alpine-linux", "audio", "alsa", "arecord", "openrc", "php"]
type: project-guide
difficulty: intermediate
sourceType: github-repo
youtubeId: QZQ9V8zdmpE
githubRepo: XtendedGreg/RaspberryPi-Audio-Recorder
hardware: ["Raspberry Pi", "USB External Sound Card (ALSA)", "MicroSD Card (Alpine Linux)"]
---

If you record live broadcasts, studio feeds, or meetings and want an appliance that just captures uncompressed audio reliably without a bloated desktop, a **Raspberry Pi running Alpine Linux** with a USB audio interface gets the job done with minimal overhead.

## Architecture (from Repository Files)

The [XtendedGreg/RaspberryPi-Audio-Recorder](https://github.com/XtendedGreg/RaspberryPi-Audio-Recorder) repo lays out a clean drop-in `root/` tree:

| File Path | Purpose |
| :--- | :--- |
| `/usr/bin/audiorec` | Captures 48 kHz, 32-bit signed little-endian stereo WAV files into `/tmp/recordings/` using `arecord`. |
| `/etc/init.d/audiorec` | OpenRC service managing the recorder process. |
| `/usr/bin/audiorec-watcher` | Companion watcher script monitoring recording storage/status. |
| `/etc/init.d/audiorec-watcher` | OpenRC service managing the watcher loop. |
| `/var/www/localhost/htdocs/index.php` | Simple web interface for interacting with the recorder and files over the network. |

## Core Recording Command (`/usr/bin/audiorec`)

```sh
#!/bin/ash
if [ ! -e /tmp/recordings ]; then mkdir /tmp/recordings; fi

arecord -c 2 -f S32_LE -r 48000 -V stereo \
  /tmp/recordings/$(date +%Y-%m-%d_%H.%M.%S_%Z).wav

exit 0
```

- `-c 2` — 2 channels (stereo)
- `-f S32_LE` — 32-bit signed little-endian PCM
- `-r 48000` — 48 kHz broadcast-standard sample rate
- `-V stereo` — live terminal stereo VU meter
- Output filenames use timestamp + timezone (`YYYY-MM-DD_HH.MM.SS_TZ.wav`)

## Setup Overview

1. Start from a base Alpine Linux installation on Raspberry Pi with networking and `lbu` configured.
2. Install ALSA utilities and web server dependencies (`alsa-utils`, `php82`, and your chosen HTTP server such as `lighttpd` or `nginx`).
3. Verify your external USB sound card is detected with `arecord -l` and set it as default ALSA capture device if needed.
4. Copy the files from `root/` in the repository into matching filesystem paths (`/usr/bin/`, `/etc/init.d/`, `/var/www/localhost/htdocs/`).
5. Make scripts executable (`chmod +x /usr/bin/audiorec* /etc/init.d/audiorec*`), enable them via `rc-update add audiorec default` and `rc-update add audiorec-watcher default`, and register custom paths with `lbu add` before `lbu commit -d`.

> **Disk / RAM Consideration:** Because `/tmp/recordings` lives in RAM on diskless Alpine setups, 48 kHz / 32-bit stereo WAV consumes ~384 KB/sec (~1.38 GB/hour). For long sessions, mount external USB/NVMe storage or tune the watcher script to offload completed recordings.
