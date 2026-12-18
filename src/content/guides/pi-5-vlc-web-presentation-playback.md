---
title: "Raspberry Pi 5 Presentation Video Playback Engine with VLC & Web Control"
description: "Lessons learned moving from a Raspberry Pi 4 (underpowered) and Alpine Linux blockers to a reliable Raspberry Pi 5 presentation video player powered by VLC and remote web control."
pubDate: 2024-01-15
topic: raspberry-pi
tags: ["raspberry-pi-5", "vlc", "video-playback", "web-control", "presentation", "av"]
type: project-guide
difficulty: intermediate
sourceType: video-guide
youtubeId: F-k7urP1aRE
relatedVideos:
  - id: KZTsETAWZKM
    title: "Attempt 1: Presentation Video Playback Engine on Alpine Linux"
hardware: ["Raspberry Pi 5", "HDMI Display", "Network Control Browser"]
---

Building a reliable, remotely triggered presentation video player for live events requires smooth full-screen decoding and an intuitive browser interface for operators. This guide documents **Attempt 2**—why the project moved from a Raspberry Pi 4 and Alpine Linux to a **Raspberry Pi 5 on Raspberry Pi OS** running **VLC** with its built-in HTTP web control interface.

## What Changed Between Attempt 1 and Attempt 2

- **Hardware jump (Pi 4 → Pi 5):** On the Raspberry Pi 4, decoding performance struggled under live playback requirements. The Raspberry Pi 5's faster CPU and updated graphics stack deliver consistent, drop-free playback.
- **OS choice (Alpine → Raspberry Pi OS):** While Attempt 1 on Alpine Linux explored the core architecture goals, roadblocks in video stack integration prevented a full test. Moving to Raspberry Pi OS unlocked mature desktop/DRM video output and straightforward VLC installation.

## Enabling VLC's Built-In HTTP Web Control

1. Install VLC on Raspberry Pi OS:

```bash
sudo apt update && sudo apt install -y vlc
```

2. Launch VLC headless or fullscreen on the connected display with its HTTP remote interface enabled on port `8080` (always choose a strong password):

```bash
vlc --fullscreen --extraintf http --http-port 8080 --http-password "your-strong-password" /path/to/videos/
```

3. From any laptop, tablet, or phone on the same LAN, open `http://<pi-ip>:8080/` (leave the username blank and enter your password) to cue, play, pause, loop, scrub, and adjust volume remotely.

> **Production Tip:** Always keep the control interface on a dedicated, isolated show VLAN—never expose VLC's HTTP interface directly to the public internet.
