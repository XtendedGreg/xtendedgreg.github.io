---
title: "Alpine Linux on Raspberry Pi: Essential Commands, apk, and lbu Persistence"
description: "Quick reference cheat sheet covering core Linux navigation commands, pipes, editors, apk package management, lbu state commits, and system inspection on Alpine Linux."
pubDate: 2023-08-23
updatedDate: 2023-08-27
topic: alpine-linux
tags: ["alpine-linux", "cli", "apk", "lbu", "busybox", "cheatsheet", "raspberry-pi"]
type: tutorial-series
difficulty: beginner
sourceType: video-guide
youtubeId: OHbCE9-vUHE
relatedVideos:
  - id: rY6JbM2m9a8
    title: "Alpine Linux on Raspberry Pi Basics: Commands You Need To Know! 2"
hardware: ["Raspberry Pi (Alpine Linux)"]
series:
  id: alpine-pi-basics
  title: "Alpine Linux on Raspberry Pi Basics"
  part: 2
  total: 6
---

Managing a headless Alpine Linux Raspberry Pi means living comfortably in the BusyBox `ash` shell. This two-part reference pulls together every core command covered in the series—from moving around directories and combining commands with pipes to managing packages with `apk` and saving state with `lbu`.

## Part 1: Files, Navigation & Editors

| Command | What It Does | Example |
| :--- | :--- | :--- |
| `pwd` | Print present working directory | `pwd` |
| `ls` | List directory contents | `ls -la /etc` |
| `cd` | Change current directory | `cd /etc/init.d` |
| `mkdir` | Create a new directory | `mkdir -p /etc/myapp` |
| `rmdir` | Remove an empty directory | `rmdir old_dir` |
| `less` | Page through a text file | `less /var/log/messages` |
| `grep` | Search for matching lines | `grep -i error /var/log/messages` |
| `tail` | Show the end of a file (or follow live with `-f`) | `tail -f /var/log/messages` |
| `chmod` | Change file permissions | `chmod +x /usr/local/bin/script.sh` |
| `vi` | Built-in modal text editor (`i` insert, `Esc` then `:wq` save/quit) | `vi /etc/hosts` |
| `nano` | Beginner-friendly editor (install with `apk add nano`) | `nano /etc/hosts` |

### Combining Commands with Pipes (`|`)

Send the stdout of one command into the stdin of the next:

```sh
ls -la /etc | grep ntp
cat /var/log/messages | grep sshd | tail -n 20
```

## Part 2: `apk`, `lbu`, and System Inspection

### Package Management (`apk`)

```sh
apk update                 # Refresh package index from mirrors
apk search <package>       # Search available packages
apk add <package>          # Install a package
apk del <package>          # Remove a package
apk upgrade                # Upgrade all installed packages
apk cache clean            # Clear old cached .apk files
```

### Saving State in Diskless Mode (`lbu`)

```sh
lbu status                 # Preview changed files not yet committed
lbu add /path/to/file      # Track paths outside /etc (e.g. /usr/local/bin)
lbu exclude /path/to/skip  # Exclude sockets/temp files inside tracked dirs
lbu commit                 # Save overlay archive to boot media
lbu commit -d              # Save overlay and delete the previous backup
```

### Networking & Process Diagnostics

```sh
ifconfig                   # Show network interfaces and IP addresses
top                        # Interactive process and CPU/RAM monitor
uname -a                   # Show kernel version and CPU architecture
poweroff                   # Safely shut down (or reboot)
```
