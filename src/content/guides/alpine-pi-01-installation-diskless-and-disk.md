---
title: "Alpine Linux on Raspberry Pi: Diskless & Full Disk Installation"
description: "Prepare a FAT32 SD card, boot Alpine Linux on Raspberry Pi, run setup-alpine, understand RAM-backed diskless mode vs. full disk installs, and persist changes with lbu."
pubDate: 2023-05-23
updatedDate: 2025-04-14
topic: alpine-linux
tags: ["alpine-linux", "raspberry-pi", "installation", "setup-alpine", "lbu", "diskless", "sd-card"]
type: tutorial-series
difficulty: beginner
sourceType: video-guide
youtubeId: jhtXjLUZB9g
relatedVideos:
  - id: xKUCGc5x6JQ
    title: "Disk Installation of Alpine Linux on Raspberry Pi"
hardware: ["Raspberry Pi", "MicroSD Card (FAT32)", "Keyboard + HDMI or Serial Console"]
series:
  id: alpine-pi-basics
  title: "Alpine Linux on Raspberry Pi Basics"
  part: 1
  total: 6
---

Alpine Linux shines on Raspberry Pi appliances because its default **diskless mode** runs entirely from RAM while leaving the SD card mounted read-only—eliminating card corruption when power gets yanked. When you need full disk space for heavy applications or databases, Alpine also supports a traditional **disk installation**.

## Diskless (RAM) vs. Disk Installation

| Mode | Where Root `/` Lives | Best For | Persistence |
| :--- | :--- | :--- | :--- |
| **Diskless (default)** | RAM (`tmpfs`) | Clocks, encoders, NUT servers, syslog collectors, unattended appliances | Explicit via `lbu commit -d` (writes `.apkovl.tar.gz` overlay) |
| **Disk (`sys`)** | Partition on SD/NVMe | Databases, development boxes, large caches, Docker hosts | Standard persistent Linux filesystem |

## Step-by-Step Diskless Installation

### 1. Format & Extract Alpine onto the SD Card

1. Format your MicroSD card as **FAT32**.
2. Download the matching Raspberry Pi tarball from [alpinelinux.org/downloads](https://alpinelinux.org/downloads/) (`armhf`, `armv7`, or `aarch64` depending on your Pi model).
3. Extract the archive contents directly to the root of the FAT32 SD card.
4. Eject safely, insert into the Pi, and power on.

### 2. Log In & Run `setup-alpine`

At the login prompt, sign in as `root` (no password initially), then launch the guided installer:

```sh
setup-alpine
```

Walk through:
- Keyboard layout, hostname, and network interface (`eth0` DHCP/static or Wi-Fi).
- Root password and timezone.
- SSH server (OpenSSH is standard for headless management) and NTP client (`chrony`).
- **APK mirror** (select fastest mirror).
- **Disk & Cache:** Choose your SD card partition (`mmcblk0p1`) to store **`lbu` configs** and optionally the **APK package cache** so packages reinstall offline on reboot.

### 3. Persist Your First Changes with `lbu`

Remember: in diskless mode, changes in RAM vanish on reboot unless committed!

```sh
# Install a test package
apk add nano

# Save overlay and delete previous backup archive
lbu commit -d

# Reboot to verify both config and package survive
reboot
```

## Full Disk Installation Option

For projects that need full persistent storage across the entire SD card or NVMe drive (covered in the companion video [Disk Installation of Alpine Linux on Raspberry Pi](https://youtube.com/live/xKUCGc5x6JQ)), create a dedicated Linux partition and run `setup-disk -m sys /mnt` (or select `sys` when `setup-alpine` asks how to use the disk).

## Video Chapters (Diskless Install)

- `00:00` Start & SD Card Preparation
- `02:56` Downloading & Extracting Alpine Linux
- `04:32` Booting Up & Logging In
- `05:58` `setup-alpine`
- `10:38` Committing Changes Using `lbu`
- `11:06` Installing & Searching Packages with `apk`
- `12:46` Rebooting & Inspecting Config on the SD Card
