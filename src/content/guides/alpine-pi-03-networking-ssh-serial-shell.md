---
title: "Alpine Linux on Raspberry Pi: Networking, SSH, Serial Console & Custom Config Shell"
description: "Configure Alpine networking, key-based SSH access, USB/onboard serial consoles, and a restricted menu-driven config shell using dialog and doas."
pubDate: 2023-09-11
updatedDate: 2024-10-08
topic: alpine-linux
tags: ["alpine-linux", "networking", "ssh", "serial-console", "dialog", "doas", "raspberry-pi"]
type: tutorial-series
difficulty: intermediate
sourceType: video-guide
youtubeId: GN-Qz02geBU
relatedVideos:
  - id: zIkCZQMZJXo
    title: "Alpine Linux on Raspberry Pi Basics: SSH and Controlling Serial Devices"
  - id: sVxxmtI0sYQ
    title: "Alpine Linux on Raspberry Pi Basics: Build Custom Config Shell and Serial Login"
githubGist: https://gist.github.com/XtendedGreg/e756bb05af1dc2d783aa6040970b03b8
hardware: ["Raspberry Pi", "USB-to-Serial Adapter (3.3V compatible for onboard UART)"]
series:
  id: alpine-pi-basics
  title: "Alpine Linux on Raspberry Pi Basics"
  part: 3
  total: 6
---

Headless appliances need three dependable access layers: properly configured **networking**, passwordless **key-based SSH**, and an out-of-band **serial console** that works even when you don't know the Pi's IP address. On top of that, you can assign a restricted **`dialog`-based config shell** so end users can adjust settings without getting full root access.

## 1. Networking Basics

Alpine manages interfaces through `/etc/network/interfaces` (applied with `rc-service networking restart` or `setup-interfaces`). Always inspect active addresses with `ifconfig` or `ip addr`, verify routing with `ip route`, and persist changes via `lbu commit -d`.

## 2. Passwordless SSH & Remote Serial Devices

1. Generate an SSH key pair on your workstation (`ssh-keygen -t ed25519`) and append your `.pub` key to `~/.ssh/authorized_keys` on the Pi.
2. Disable password auth in `/etc/ssh/sshd_config` once key login is verified.
3. Connect USB-to-serial adapters to control switches, routers, or console gear remotely over that encrypted SSH session.

## 3. Build a Restricted Custom Config Shell (`dialog` + `doas`)

From the companion [GitHub Gist](https://gist.github.com/XtendedGreg/e756bb05af1dc2d783aa6040970b03b8), a custom login shell lets users perform only explicit, approved configuration tasks:

```sh
# Install bash and dialog
apk add bash dialog

# Stage your menu script (e.g. shell_two.sh)
cp shell_two.sh /bin/shell_two.sh
chmod +x /bin/shell_two.sh
lbu add /bin/shell_two.sh
lbu commit -d
```

Create a restricted user whose login shell points directly to your menu script:

```sh
addgroup configUser
adduser -s /bin/shell_two.sh -G configUser myconfiguser
passwd -u myconfiguser
lbu add /home/myconfiguser
lbu commit -d
```

If menu items need specific root commands without giving full `root` access, grant scoped permissions with `doas`:

```sh
apk add doas
echo "permit nopass :configUser as root cmd <command>" > /etc/doas.d/configUser.conf
lbu commit -d
```

## 4. Enable Login Over Serial Console (`getty`)

For the Raspberry Pi's onboard UART (**note: 3.3V logic—use a compatible adapter or level shifter**), enable it in `/media/mmcblk0p1/usercfg.txt`:

```sh
mount -o remount,rw /media/mmcblk0p1
echo "enable_uart=1" >> /media/mmcblk0p1/usercfg.txt
mount -o remount,ro /media/mmcblk0p1
```

Confirm the serial device name with `ls /dev/tty*`, then add a `getty` entry to `/etc/inittab`:

```text
# Onboard UART or USB-serial adapter
# ttyS0::respawn:/sbin/getty -L ttyS0 115200 vt100
ttyUSB0::respawn:/sbin/getty -L ttyUSB0 115200 vt100
```

Reload `init` (`kill -HUP 1` or reboot) and whitelist the TTY in `/etc/securetty` (add `ttyUSB0` or `ttyS0`), then commit with `lbu commit -d`. Test logging in as `myconfiguser` via PuTTY or `screen`.
