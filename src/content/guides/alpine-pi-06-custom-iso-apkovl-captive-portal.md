---
title: "Alpine Linux on Raspberry Pi: Custom ISOs, APKOVL Cloning & Captive Portals"
description: "Scale and deploy Alpine Linux appliances by cloning APKOVL overlays, building custom boot images with mkimage, and setting up a NoDogSplash Wi-Fi captive portal."
pubDate: 2024-06-02
updatedDate: 2024-08-12
topic: alpine-linux
tags: ["alpine-linux", "mkimage", "apkovl", "custom-iso", "captive-portal", "nodogsplash", "access-point"]
type: tutorial-series
difficulty: advanced
sourceType: video-guide
youtubeId: zKs3ofDvxOQ
relatedVideos:
  - id: r3eF5ftGf1c
    title: "Copy Alpine Linux APKOVL File to a New Installation"
  - id: vCRdlZjwhsE
    title: "Alpine Linux on Raspberry Pi Basics: Captive Portal"
  - id: Uagq3oZrk6k
    title: "Alpine Linux on Raspberry Pi Basics: Access Point"
githubGist: https://gist.github.com/XtendedGreg/9d712c47b63091c9e84f7b5c7b2e2e6e
hardware: ["Raspberry Pi (including Pi 5 NVMe)", "Wi-Fi Interface (for AP/Captive Portal)"]
series:
  id: alpine-pi-basics
  title: "Alpine Linux on Raspberry Pi Basics"
  part: 6
  total: 6
---

Once you have a working Alpine Linux appliance (like the [NTP Clock](/guides/alpine-linux-ntp-clock/) or a custom access point), the final step is **repeatable deployment**: cloning your configuration onto new hardware with `*.apkovl.tar.gz`, baking a custom image with `mkimage`, or deploying a splash-gated Wi-Fi **captive portal**.

## 1. Fast Cloning via `APKOVL` Overlay

In diskless Alpine Linux, `lbu commit` packages every tracked configuration change and installed package manifest into a single `<hostname>.apkovl.tar.gz` file on the boot media.

- **To clone a project to a second Pi:**
  1. Prepare a fresh FAT32 SD card with the matching Alpine Linux release files.
  2. Copy your `<hostname>.apkovl.tar.gz` overlay (and any extra assets like `usercfg.txt` or scripts) onto the root of the new card.
  3. Boot the new Pi—Alpine restores packages from cache/mirrors and applies your exact configuration automatically.
  4. Update host-specific settings (hostname, static IP, SSH host keys if needed) and run `lbu commit -d`.

## 2. Building a Custom Image with `mkimage`

For larger rollouts or NVMe-booting Raspberry Pi 5 builds, creating a custom image directly with **`mkimage`** (following the official [Alpine Linux Custom ISO Wiki](https://wiki.alpinelinux.org/wiki/How_to_make_a_custom_ISO_image_with_mkimage)) bakes your kernel, packages, and default overlays into a single distributable image from the ground up.

This approach scales far better than manually cloning SD cards when distributing images to multiple sites or collaborators.

## 3. Wi-Fi Access Point & Captive Portal (`NoDogSplash`)

After standing up a Raspberry Pi Wi-Fi access point (covered in the companion video [Alpine Linux on Raspberry Pi Basics: Access Point](https://youtube.com/live/Uagq3oZrk6k)), you can add a splash-page **captive portal** by compiling **NoDogSplash** from source on Alpine Linux.

Follow the step-by-step live troubleshooting notes and exact build flags captured in the [companion NoDogSplash Gist](https://gist.github.com/XtendedGreg/9d712c47b63091c9e84f7b5c7b2e2e6e).
