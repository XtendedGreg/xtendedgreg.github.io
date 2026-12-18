---
title: "Upgrading Alpine Linux on x86_64 & Raspberry Pi with an Automated Script"
description: "Upgrade diskless Alpine Linux installations in place to the latest stable release while checking package compatibility and preserving community repositories."
pubDate: 2024-06-10
updatedDate: 2025-07-07
topic: alpine-linux
tags: ["alpine-linux", "upgrade", "apk", "lbu", "raspberry-pi", "x86-64", "automation"]
type: project-guide
difficulty: intermediate
sourceType: github-repo
youtubeId: 68GfQDTjJks
relatedVideos:
  - id: Kg4a-Wf1pZE
    title: "Upgrade Alpine Linux OS on Raspberry Pi - Manually and via Automatic Script"
githubRepo: XtendedGreg/alpine-os-updater
hardware: ["Raspberry Pi (Alpine Linux)", "x86_64 PC (Alpine Linux)"]
---

Upgrading a diskless Alpine Linux Raspberry Pi between major releases involves more than `apk upgrade`—you also have to swap boot media kernel/modloop files, update `/etc/apk/repositories`, and verify that every installed package still exists in the new release. `alpine-os-updater` automates the entire workflow in place.

## What `upgrade.sh` Does

1. **Updates current-branch packages first** so networking and SSH come back cleanly after reboot.
2. **Checks package availability** in the target stable release and prompts before making changes if any installed packages no longer exist.
3. **Preserves community repository settings** while backing up your previous list to `/etc/apk/repositories.bak`.
4. **Reboots automatically** and executes a first-boot finishing script to transition repositories and reinstall/update packages.
5. **Writes a completion log** at the root of the boot media for easy auditing.

## Quick Run Command

From SSH or the local console on your Alpine Linux system:

```sh
wget --no-cache -qO- https://raw.githubusercontent.com/XtendedGreg/alpine-os-updater/main/upgrade.sh | ash
```

Follow the prompts—especially if the compatibility check flags packages that were renamed or removed between Alpine versions. Once complete, the system reboots automatically and finishes the upgrade on first boot.

## Compatibility Notes

- **Tested smoothly:** Alpine Linux 3.18.x upgrading to the latest stable release (3.19+) completed cleanly without significant impact.
- **Older releases (back to 3.11.2):** Base OS upgrades, networking, and SSH recovered consistently, though deprecated/removed packages occasionally needed manual cleanup afterward.
- **Custom apps:** Always verify custom binaries or third-party dependencies after jumping across major versions.

## Troubleshooting

- **`UNTRUSTED` or `ssl_client` errors when running `wget`:** The Pi's CA certificates are outdated or the system clock is wrong. Update `ca-certificates` and/or set the date via NTP before re-running the script.
- **First-boot finishing script errors:** Most stem from an incorrect system date right after reboot. Fix the clock/connectivity and re-run the exact same `wget` command—when the script detects you are already on the latest version, it offers to re-run only the finishing script.
- **Restoring custom repositories:** Check `/etc/apk/repositories.bak` to port any third-party repo URLs into the new `/etc/apk/repositories`.
