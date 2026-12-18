---
title: "Raspberry Pi 5 NVMe Timelapse Recorder & Downloader with FFmpeg"
description: "Capture JPEG snapshots from IP cameras or HTTP URLs every second onto an encrypted NVMe SSD on Raspberry Pi 5, encode hourly H.265 MP4s, auto-prune old storage, and share via SFTP/SMB."
pubDate: 2024-11-11
topic: raspberry-pi
tags: ["raspberry-pi-5", "nvme", "ffmpeg", "timelapse", "h265", "btrfs", "alpine-linux", "samba"]
type: project-guide
difficulty: advanced
sourceType: github-repo
youtubeId: BK5nzT3SaUw
githubRepo: XtendedGreg/timelapse-downloader
hardware: ["Raspberry Pi 5", "NVMe SSD + PCIe M.2 HAT", "IP Camera or Updating JPEG URL"]
---

`timelapse-downloader` turns a Raspberry Pi 5 with an NVMe SSD (running Alpine Linux) into a resilient, encrypted timelapse appliance. It grabs a JPEG snapshot from a URL every second, assembles hourly **H.265 MP4** videos using **FFmpeg**, organizes archives by date and time, automatically deletes the oldest files when disk usage crosses your threshold, and exposes recordings safely over **SFTP** or **SMB**.

## Key Components in the Repository

- **Binaries (`/bin/`):** `timelapse-downloader`, `timelapse-archiver`, `timelapse-loader`, `timelapse-cleanup`, `timelapse-deleteEarliestFile`
- **OpenRC Services (`/etc/init.d/`):** `timelapse-loader`, `timelapse-downloader`, `timelapse-archiver`, `btrfs-scan`
- **Configuration Tree (`/etc/timelapse/`):**
  - `downloader/inputStream`, `downloader/inputFlags`, `downloader/interval`
  - `archiver/framerate`, `archiver/peerServerEnable`, `archiver/peerServerAddress`, `archiver/peerServerCredentials`
  - `storage/drive`, `storage/drivePercentLimit`, `storage/passphrase`
  - `cache/passphrase`
  - `timezone`

## Installation Overview (from Standalone Guide)

### 1. Install Dependencies & Btrfs Support

```sh
apk add screen dislocker coreutils tzdata cryptsetup samba mbedtls fuse ntfs-3g cifs-utils ruby sfdisk btrfs-progs
echo btrfs >> /etc/modules
```

Copy all files from the repository's `root/` directory to their matching system paths, then enable `btrfs-scan`:

```sh
chmod +x /etc/init.d/btrfs-scan
rc-update add btrfs-scan boot
```

### 2. Configure SMB Share Access

```sh
adduser -D -H samba
smbpasswd -a samba

adduser <username>
smbpasswd -a <username>

rc-update add samba
rc-service samba start
```

### 3. Build Dislocker from Source

If mounting BitLocker-encrypted storage volumes, compile `dislocker` and remove build dependencies afterward:

```sh
apk add alpine-sdk fuse-dev mbedtls-dev ruby-dev cmake
git clone https://github.com/Aorimn/dislocker.git
cd dislocker && cmake . && make && make install
apk del alpine-sdk fuse-dev mbedtls-dev ruby-dev cmake
echo fuse >> /etc/modules
```

### 4. Enable Services & Persist with `lbu`

```sh
chmod +x /etc/init.d/timelapse-* /bin/timelapse-*
rc-update add timelapse-loader default

lbu add /etc/init.d/timelapse-* /etc/init.d/btrfs-scan /var/lib/samba /usr/local/bin/dislocker* /usr/local/lib/libdislocker.so* /bin/timelapse-*
lbu exclude /var/lib/samba/private/msg.sock
```

### 5. Lock Down Credentials & Set Config Values

```sh
chmod 600 /etc/timelapse/archiver/peerServerCredentials
chmod 600 /etc/timelapse/cache/passphrase
chmod 600 /etc/timelapse/downloader/inputStream
chmod 600 /etc/timelapse/storage/passphrase

echo -n "0" > /etc/timelapse/downloader/interval
echo -n "<URL>" > /etc/timelapse/downloader/inputStream
echo -n "<passphrase>" > /etc/timelapse/storage/passphrase
echo -n "<passphrase>" > /etc/timelapse/cache/passphrase
vi /etc/timelapse/archiver/peerServerCredentials

lbu commit -d
```

## Storage & Applications

Great for security cameras, live weather/sky cams, construction sites, or periodic screen captures. Using an NVMe drive on Raspberry Pi 5 (or any SSD) prevents the SD card wear-out caused by writing a JPEG every second around the clock.
