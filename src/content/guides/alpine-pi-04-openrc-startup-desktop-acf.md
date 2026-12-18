---
title: "Alpine Linux on Raspberry Pi: OpenRC Startup Scripts, Desktop RDP & ACF Web UI"
description: "Run custom scripts automatically at boot with OpenRC init.d services, optionally install a minimalist RDP-accessible desktop, or manage Alpine via the native ACF web UI."
pubDate: 2023-09-18
updatedDate: 2024-12-01
topic: alpine-linux
tags: ["alpine-linux", "openrc", "init-d", "acf", "web-ui", "desktop", "rdp", "raspberry-pi"]
type: tutorial-series
difficulty: intermediate
sourceType: video-guide
youtubeId: y8zSrk3r25E
relatedVideos:
  - id: 7TwWytcBsXI
    title: "Alpine Linux on Raspberry Pi Basics: Desktop Install with RDC Access"
  - id: 9QZAL387ThE
    title: "Linux Basics - Controlling Alpine Linux using ACF Web UI"
hardware: ["Raspberry Pi (Alpine Linux)"]
series:
  id: alpine-pi-basics
  title: "Alpine Linux on Raspberry Pi Basics"
  part: 4
  total: 6
---

Alpine Linux uses **OpenRC** instead of `systemd`. Once you know how to drop an init script into `/etc/init.d/`—and when to reach for a web UI (**ACF**) or lightweight desktop with **RDP**—automating and administering headless Raspberry Pi nodes becomes straightforward.

## 1. Boot-Time Startup Scripts with OpenRC

Create an executable script in `/etc/init.d/<service-name>` using the `openrc-run` shebang:

```sh
#!/sbin/openrc-run

name="my-service"
description="Run custom startup task"
command="/usr/local/bin/my-script.sh"
command_background="yes"
pidfile="/run/${RC_SVCNAME}.pid"

depend() {
    need net
    after firewall
}
```

Enable, start, and persist:

```sh
chmod +x /etc/init.d/my-service /usr/local/bin/my-script.sh
rc-update add my-service default
rc-service my-service start
lbu add /usr/local/bin/my-script.sh /etc/init.d/my-service
lbu commit -d
```

Check status anytime with `rc-service my-service status` or list enabled boot services with `rc-status`.

## 2. Native Web Administration with ACF

Don't want to live exclusively in SSH? Alpine ships with the **Alpine Configuration Framework (ACF)**—a built-in lightweight web administration UI. Run the guided installer directly from the console:

```sh
setup-acf
```

Commit changes with `lbu commit -d`, then browse to your Pi's IP over HTTPS to view system status, manage services, inspect logs, and adjust basic configuration without a dedicated monitor or console cable.

## 3. Minimalist Desktop with Remote Desktop (RDP)

When a project genuinely needs a GUI (for example, kiosk previewing or browser-based tools), install a lightweight desktop environment alongside an RDP server (`xrdp`) so you can connect from Windows Remote Desktop Connection or any RDP client without keeping a monitor attached to the Pi.
