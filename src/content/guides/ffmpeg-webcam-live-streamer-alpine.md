---
title: "FFmpeg Webcam Live Streaming Encoder on Alpine Linux"
description: "Turn a Raspberry Pi running Alpine Linux into a dedicated hardware-accelerated H.264 webcam or HDMI capture live streaming encoder with FFmpeg and OpenRC."
pubDate: 2023-11-27
topic: broadcast-and-av
tags: ["ffmpeg", "live-streaming", "webcam", "alpine-linux", "raspberry-pi", "h264", "v4l2", "alsa"]
type: project-guide
difficulty: intermediate
sourceType: github-repo
youtubeId: oQlZpXU7r-U
relatedVideos:
  - id: wf4MQ0ovknY
    title: "Building Video Streamer on Raspberry Pi"
githubRepo: XtendedGreg/ffmpegWebcamStreamer
hardware: ["Raspberry Pi (ARMv7 Alpine Linux)", "UVC USB Webcam or HDMI Capture Card"]
---

A tiny Alpine Linux Raspberry Pi paired with a UVC USB webcam or HDMI capture dongle makes a rock-solid, appliance-grade live streaming encoder. It boots cleanly from read-only media, runs FFmpeg inside a `screen` session supervised by OpenRC, and leverages `h264_v4l2m2m` hardware encoding.

## Prerequisites

- Raspberry Pi running Alpine Linux (ARMv7) with the `community` APK repository enabled (see [Alpine Linux on Raspberry Pi installation](/guides/alpine-pi-01-installation-diskless-and-disk/)).
- A UVC-compatible USB webcam or HDMI capture device.

## Installation

```sh
# 1. Install dependencies
apk add ffmpeg v4l-utils alsa-utils screen unzip nano

# 2. Download and extract repository
wget -O ffmpegWebcamStreamer.zip https://github.com/XtendedGreg/ffmpegWebcamStreamer/archive/refs/heads/main.zip
unzip ffmpegWebcamStreamer.zip
apk del unzip

# 3. Copy scripts and config
cp ffmpegWebcamStreamer-main/Code/bin/ffmpeg-run /bin/ffmpeg-run
cp ffmpegWebcamStreamer-main/Code/etc/init.d/ffmpeg /etc/init.d/ffmpeg
mv /etc/motd /etc/motd.bak
cp ffmpegWebcamStreamer-main/Code/etc/motd /etc/motd
mkdir -p /etc/ffmpeg-run
if [ ! -e /etc/ffmpeg-run/config ]; then
  cp ffmpegWebcamStreamer-main/Code/etc/ffmpeg-run/config /etc/ffmpeg-run/config
fi

# 4. Permissions, OpenRC, and LBU persistence
chmod +x /bin/ffmpeg-run /etc/init.d/ffmpeg
lbu add /bin/ffmpeg-run /etc/init.d/ffmpeg
rc-update add ffmpeg default
lbu commit -d

# 5. Update boot usercfg.txt (enables vc4-fkms-v3d & arm_boost=1)
mount /media/mmcblk0p1 -o rw,remount
cp ffmpegWebcamStreamer-main/Code/media/mmcblk0p1/usercfg.txt /media/mmcblk0p1/usercfg.txt
mount /media/mmcblk0p1 -o ro,remount
```

Edit `/etc/ffmpeg-run/config` with your input device, resolution, frame rate, bitrate, and output stream URL, then reboot.

## How `/bin/ffmpeg-run` Encodes

```sh
#!/bin/ash
source /etc/ffmpeg-run/config

while true; do
  ffmpeg -fflags +igndts \
    -re -f v4l2 -input_format ${videoFormat} -video_size ${videoWidth}x${videoHeight} -i ${videoInput} \
    -re -f alsa -channels ${audioChannels} -sample_rate ${audioSamplerate} -i ${audioInput} \
    -vf fps=${outputFramerate},setpts=N/${outputFramerate}/TB \
    -c:v h264_v4l2m2m -b:v ${outputVideoBitrate} -pix_fmt yuv420p -g ${outputFramerate} \
    -c:a mp3 -b:a ${outputAudioBitrate} -ar ${audioSamplerate} \
    -preset ultrafast -tune zerolatency -f ${outputFormat} ${outputAddress}
done
```

Because it loops forever inside `while true`, any transient network hiccup automatically reconnects the stream.

## Runtime & Removal Commands

```sh
# Service control
/etc/init.d/ffmpeg start
/etc/init.d/ffmpeg stop
/etc/init.d/ffmpeg restart

# Attach to live FFmpeg console (detach with Ctrl+A then D)
screen -r ffmpeg
```

To uninstall cleanly, stop and remove the service (`rc-update del ffmpeg`), delete `/bin/ffmpeg-run`, `/etc/init.d/ffmpeg`, `/etc/ffmpeg-run`, and `/media/mmcblk0p1/usercfg.txt`, restore `/etc/motd.bak`, and run `lbu commit -d`.
