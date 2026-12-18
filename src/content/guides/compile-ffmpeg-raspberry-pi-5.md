---
title: "Compiling FFmpeg from Source on Raspberry Pi 5 (Raspberry Pi OS)"
description: "Walk through downloading, configuring, compiling, and benchmarking a custom FFmpeg build from source on Raspberry Pi 5 running Raspberry Pi OS."
pubDate: 2023-12-18
topic: raspberry-pi
tags: ["raspberry-pi-5", "ffmpeg", "compile", "source-build", "video", "linux"]
type: project-guide
difficulty: intermediate
sourceType: video-guide
youtubeId: if9UG4kJ9L4
hardware: ["Raspberry Pi 5", "Active Cooler recommended"]
---

Distro-packaged FFmpeg builds often omit specific codecs, newer filters, or hardware-acceleration options. Thanks to the **Raspberry Pi 5**'s substantially faster quad-core CPU, compiling **FFmpeg from source** right on the board is practical and makes a great hands-on introduction to building C projects on Linux.

## General Source Build Workflow

1. **Install build dependencies & codec dev headers:**

```bash
sudo apt update
sudo apt install -y autoconf automake build-essential cmake git pkg-config \
  libass-dev libfreetype6-dev libgnutls28-dev libmp3lame-dev libopus-dev \
  libtool libvorbis-dev libvpx-dev libx264-dev libx265-dev zlib1g-dev
```

2. **Clone FFmpeg source:**

```bash
git clone --depth 1 https://git.ffmpeg.org/ffmpeg.git ~/ffmpeg-src
cd ~/ffmpeg-src
```

3. **Configure desired features & compile across all 4 cores (`-j4`):**

```bash
./configure \
  --enable-gpl --enable-gnutls --enable-libass --enable-libfreetype \
  --enable-libmp3lame --enable-libopus --enable-libvorbis --enable-libvpx \
  --enable-libx264 --enable-libx265

make -j$(nproc)
```

4. **Verify & install:**

```bash
./ffmpeg -version
sudo make install
```

> **Tip:** Monitor CPU temperature and throttling during long `-j4` builds with `vcgencmd measure_temp` and `vcgencmd get_throttled`. Active cooling keeps the Raspberry Pi 5 boosted smoothly throughout compilation.
