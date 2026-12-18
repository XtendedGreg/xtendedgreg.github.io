---
title: "FFmpeg Framebuffer Digital Video Clock on Alpine Linux & Raspberry Pi"
description: "Overlay a centered live date and time clock directly onto a looping motion video background using FFmpeg and the Linux framebuffer—no X11 or desktop required."
pubDate: 2025-07-08
topic: raspberry-pi
tags: ["ffmpeg", "raspberry-pi", "alpine-linux", "framebuffer", "digital-signage", "openrc", "lbu"]
type: project-guide
difficulty: intermediate
sourceType: github-repo
youtubeId: aa3h_ntRh4I
githubRepo: XtendedGreg/digital-clock-with-video
hardware: ["Raspberry Pi", "HDMI Display (/dev/fb0)", "MicroSD Card (Alpine Linux)"]
---

Need a crisp studio clock or lobby display with a looping video backdrop—without the overhead of a window manager or browser kiosk? **`videoClock`** renders a real-time clock directly onto the Linux framebuffer (`/dev/fb0`) using **FFmpeg** on minimal **Alpine Linux**.

## Key Features

- **Motion video background:** Loops any FFmpeg-compatible MP4 clip.
- **Pre-scaled for low CPU usage:** Automatically detects framebuffer resolution via `ffprobe` and pre-scales the clip into `/tmp` before launching the clock overlay.
- **Automatic centering & clean display:** Centers date, weekday, timezone, and HH:MM:SS text, supports 12h/24h formats, disables the blinking framebuffer cursor during runtime, and cleans up `/tmp` on stop.

## Requirements & Package Install

```sh
apk update
apk add screen ffmpeg font-dejavu
```

## Installation

```sh
wget https://github.com/XtendedGreg/digital-clock-with-video/archive/refs/heads/main.zip
unzip main.zip
cd digital-clock-with-video-main

# Install runner script
cp videoClock.sh /bin/videoClock.sh
chmod +x /bin/videoClock.sh

# Install config file
mkdir -p /etc/videoClock
cp videoClock.conf /etc/videoClock/videoClock.conf

# Install OpenRC service
cp videoClock /etc/init.d/videoClock
chmod +x /etc/init.d/videoClock
rc-update add videoClock default
```

If running Alpine in diskless mode, persist the scripts via `lbu`:

```sh
lbu add /bin/videoClock.sh /etc/init.d/videoClock
lbu commit -d
```

Upload a looping MP4 clip via SFTP/WinSCP (default path `/root/background.mp4`) and persist it if using diskless mode:

```sh
lbu add /root/background.mp4
lbu commit -d
```

## Configuration Reference (`/etc/videoClock/videoClock.conf`)

| Setting | Description | Example |
| :--- | :--- | :--- |
| `VIDEO_SOURCE` | Full path to your looping background video | `/root/background.mp4` |
| `FONT_FILE` | Full path to a `.ttf` font file | `/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf` |
| `TEXT_COLOR` | Clock text color name or hex code | `white` or `#FFFFFF` |
| `TEXT_BG_COLOR` | Box color and opacity (`color@opacity`) | `black@0.5` |
| `FRAMEBUFFER` | Output framebuffer device | `/dev/fb0` |
| `SMALL_FONT_SIZE` | Font size for the date line | `30` |
| `LARGE_FONT_SIZE` | Font size for the time line | `90` |
| `TIME_FORMAT` | `12h` (with AM/PM) or `24h` | `12h` |

## Runtime Commands

```sh
service videoClock start
service videoClock stop
```

> **Important RAM Warning:** Because `videoClock.sh` pre-scales the background clip into `/tmp` (RAM in diskless Alpine Linux), keep background videos **short and seamlessly looping (15–30 seconds)** to avoid exhausting memory on a Raspberry Pi.
