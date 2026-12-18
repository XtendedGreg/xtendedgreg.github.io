---
title: "RAM-Caching Background Music Player with PHP & mpg123 on Alpine Linux"
description: "Build a reliable unattended background music player on Raspberry Pi and Alpine Linux that copies MP3s from read-only SD storage into RAM and loops them via mpg123 and PHP 8.2."
pubDate: 2023-11-20
topic: broadcast-and-av
tags: ["alpine-linux", "raspberry-pi", "audio", "mpg123", "php", "alsa", "broadcast"]
type: project-guide
difficulty: beginner
sourceType: github-repo
youtubeId: k6jqoLTWWPk
githubRepo: XtendedGreg/backgroundMusic
hardware: ["Raspberry Pi", "Analog Headphones or HDMI Audio Output", "MicroSD Card (Alpine Linux)"]
---

For retail lobbies, broadcast backup beds, hold music, or workshop ambiance, you want a music player that survives power cuts without corrupting the SD card. This project pairs **Alpine Linux** (read-only boot media), **PHP 8.2 CLI**, and **`mpg123`**: on boot it copies as many MP3s as fit into `/tmp/music/` (leaving a 10 MB safety margin in RAM), plays continuously through ALSA, and syncs cleanly whenever you swap files on the card.

## Installation

On Alpine Linux (ARMv7) with the `community` repository enabled:

```sh
# 1. Install dependencies
apk add mpg123 php82 alsa-utils screen unzip

# 2. Download and unpack repository
wget -O backgroundMusic.zip https://github.com/XtendedGreg/backgroundMusic/archive/refs/heads/main.zip
unzip backgroundMusic.zip
apk del unzip

# 3. Install script, OpenRC service, and MOTD
cp backgroundMusic-main/Code/bin/backgroundMusic.php /bin/backgroundMusic.php
cp backgroundMusic-main/Code/etc/init.d/backgroundMusic /etc/init.d/backgroundMusic
mv /etc/motd /etc/motd.bak
cp backgroundMusic-main/Code/etc/motd /etc/motd

# 4. Permissions, persistence, and startup
chmod +x /bin/backgroundMusic.php /etc/init.d/backgroundMusic
lbu add /bin/backgroundMusic.php /etc/init.d/backgroundMusic
rc-update add backgroundMusic default
lbu commit -d

# 5. Enable audio in usercfg.txt (dtparam=audio=on)
mount /media/mmcblk0p1 -o rw,remount
cp backgroundMusic-main/Code/media/mmcblk0p1/usercfg.txt /media/mmcblk0p1/usercfg.txt
mount /media/mmcblk0p1 -o ro,remount
reboot
```

## Adding MP3 Files

Music files must be MPEG/MP3 format and live in `/media/mmcblk0p1/music/`.

- **Direct SD card method:** Insert the card into your computer, create a `music` folder at the root, copy MP3s inside, eject safely, and boot.
- **Over SFTP:** Remount the boot partition read-write via SSH, upload tracks to `/media/mmcblk0p1/music`, then remount read-only:

```sh
mount /media/mmcblk0p1 -o rw,remount
mkdir -p /media/mmcblk0p1/music
# Upload MP3 files via FileZilla / SFTP to /media/mmcblk0p1/music
mount /media/mmcblk0p1 -o ro,remount
```

## Selecting the ALSA Output Device

Check device names with `aplay -L` and update the configuration at the bottom of `/bin/backgroundMusic.php`:

- **Pi 1 / 2 / 3 / 4 analog jack:** `default:CARD=Headphones`
- **Pi Zero / 5 HDMI audio:** `default:CARD=b1`

## Runtime Control

```sh
/etc/init.d/backgroundMusic start
/etc/init.d/backgroundMusic stop
/etc/init.d/backgroundMusic restart

# Attach to live mpg123 keyboard controls (detach with Ctrl+A then D)
screen -r backgroundMusic
```

Because `backgroundMusic.php` keeps track of free RAM in `/tmp/music/` with a `10 MB` reserved buffer, it automatically evicts deleted tracks and copies newly added MP3s without risking an out-of-memory crash.
