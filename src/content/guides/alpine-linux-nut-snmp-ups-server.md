---
title: "UPS Monitoring with NUT and SNMP on Alpine Linux (Raspberry Pi)"
description: "Turn a Raspberry Pi running diskless Alpine Linux into a dedicated Network UPS Tools (NUT) server and SNMP telemetry bridge with automatic client shutdown."
pubDate: 2025-06-16
topic: alpine-linux
tags: ["alpine-linux", "nut", "ups", "snmp", "raspberry-pi", "homelab", "lbu"]
type: project-guide
difficulty: intermediate
sourceType: github-repo
youtubeId: aMOPM6Cjz0w
githubRepo: XtendedGreg/alpine-linux-nut-install
hardware: ["Raspberry Pi", "CyberPower CP1500PFCLCDa UPS (USB)", "Alpine Linux SD Card"]
featured: true
---

A low-power Raspberry Pi running Alpine Linux is an ideal dedicated UPS monitoring appliance: it survives long outages with negligible battery draw, exposes **NUT (Network UPS Tools)** over TCP `3493` so every server in your rack shuts down cleanly, and bridges key UPS metrics into **SNMP** for dashboards and alerting.

This guide targets a **CyberPower CP1500PFCLCDa** connected via USB and names the UPS resource `UPS-Central01`.

## Server Side (Raspberry Pi + Alpine Linux)

Start from a base Alpine Linux installation with `setup-alpine` completed, `lbu` configured, and network access active.

### 1. Install Packages

```sh
apk update
apk add nut net-snmp nano net-snmp-tools
lbu commit -d
```

### 2. Grant USB Permissions via `udev`

Create `/etc/udev/rules.d/99-nut-ups.rules` matching your UPS USB vendor and product IDs (`0764:0601` for CyberPower CP1500PFCLCDa — check yours with `lsusb` if using another model):

```text
SUBSYSTEM=="usb", ATTR{idVendor}=="0764", ATTR{idProduct}=="0601", MODE="0660", GROUP="nut"
```

Reload udev rules:

```sh
udevadm control --reload-rules
```

### 3. Configure `ups.conf`

Edit `/etc/nut/ups.conf`:

```ini
[UPS-Central01]
    driver = usbhid-ups
    port = auto
    desc = "Cyberpower CP1500PFCLCDa"
    vendorid = 0764
    productid = 0601
    pollinterval = 15
```

### 4. Set Server Mode & Network Listener

In `/etc/nut/nut.conf`:

```ini
MODE=netserver
```

In `/etc/nut/upsd.conf`, listen on all interfaces (default TCP port `3493`):

```text
LISTEN 0.0.0.0
```

In `/etc/nut/upsd.users`, create a monitoring user:

```ini
[monitor]
    password = your_secure_password
    upsmon primary
```

### 5. Start & Test NUT

```sh
rc-service nut-upsd start
rc-update add nut-upsd default
upsc UPS-Central01@localhost
lbu commit -d
```

Confirm you see variables such as `battery.charge`, `input.voltage`, `ups.load`, and `ups.status`.

### 6. Bridge NUT Metrics to SNMP

Create `/usr/local/bin/nut-snmp.sh` so `snmpd` can expose numeric UPS values via `NET-SNMP-EXTEND-MIB`:

```sh
#!/bin/sh
readonly UPS_NAME="UPS-Central01"
readonly UPS_HOST="localhost"

if ! command -v upsc >/dev/null 2>&1; then
  echo "Error: upsc command not found." >&2
  exit 1
fi

case "$1" in
  "battery.charge")  upsc ${UPS_NAME}@${UPS_HOST} battery.charge 2>/dev/null || echo "0" ;;
  "battery.runtime") upsc ${UPS_NAME}@${UPS_HOST} battery.runtime 2>/dev/null || echo "0" ;;
  "input.voltage")   upsc ${UPS_NAME}@${UPS_HOST} input.voltage 2>/dev/null || echo "0" ;;
  "ups.load")        upsc ${UPS_NAME}@${UPS_HOST} ups.load 2>/dev/null || echo "0" ;;
  "ups.status")
    STATUS=$(upsc ${UPS_NAME}@${UPS_HOST} ups.status 2>/dev/null)
    case "$STATUS" in
      "OL") echo "1" ;; # Online
      "OB") echo "2" ;; # On Battery
      "LB") echo "3" ;; # Low Battery
      *)    echo "0" ;; # Unknown
    esac
    ;;
  *)
    echo "Unknown parameter: $1" >&2
    exit 1
    ;;
esac
exit 0
```

Make it executable and persist it in `lbu`:

```sh
chmod +x /usr/local/bin/nut-snmp.sh
lbu add /usr/local/bin/nut-snmp.sh
lbu commit -d
```

### 7. Configure & Start `snmpd`

In `/etc/snmp/snmpd.conf`, comment out the default `rocommunity`, set your private community string, and register the `extend` directives:

```text
rocommunity your_community_string

#--- NUT UPS Monitoring ---
# .1.3.6.1.4.1.8072.1.3.2.3.1.1.14.98.97.116.116.101.114.121.46.99.104.97.114.103.101 -> battery.charge
# .1.3.6.1.4.1.8072.1.3.2.3.1.1.15.98.97.116.116.101.114.121.46.114.117.110.116.105.109.101 -> battery.runtime
# .1.3.6.1.4.1.8072.1.3.2.3.1.1.13.105.110.112.117.116.46.118.111.108.116.97.103.101 -> input.voltage
# .1.3.6.1.4.1.8072.1.3.2.3.1.1.8.117.112.115.46.108.111.97.100 -> ups.load
# .1.3.6.1.4.1.8072.1.3.2.3.1.1.10.117.112.115.46.115.116.97.116.117.115 -> ups.status (1=OL, 2=OB, 3=LB)

extend battery.charge /usr/local/bin/nut-snmp.sh battery.charge
extend battery.runtime /usr/local/bin/nut-snmp.sh battery.runtime
extend input.voltage /usr/local/bin/nut-snmp.sh input.voltage
extend ups.load /usr/local/bin/nut-snmp.sh ups.load
extend ups.status /usr/local/bin/nut-snmp.sh ups.status
```

Start and verify from another host:

```sh
rc-service snmpd start
rc-update add snmpd default
lbu commit -d
```

```bash
snmpwalk -v2c -c your_community_string <your_pi_ip> NET-SNMP-EXTEND-MIB::nsExtendOutputFull
```

Expected output includes lines for `battery.charge`, `battery.runtime`, `input.voltage`, `ups.load`, and `ups.status`.

## Client Side (Automatic Graceful Shutdown)

Install the NUT client on each protected machine:

```bash
# Alpine Linux
apk update && apk add nut nano && lbu commit -d

# Debian / Ubuntu
sudo apt update && sudo apt install -y nut-client

# Fedora / RHEL / CentOS
sudo dnf install -y nut-client
```

Set `/etc/nut/nut.conf` to client mode:

```ini
MODE=netclient
```

Add the monitor target to `/etc/nut/upsmon.conf`:

```text
MONITOR UPS-Central01@<your_pi_ip> 1 monitor your_secure_password primary
```

Enable and start the service:

```bash
# Alpine Linux
rc-service nut-upsmon start
rc-update add nut-upsmon default
lbu commit -d

# Debian / Ubuntu / Fedora / RHEL
sudo systemctl enable --now nut-client.service
```

Verify communication from the client:

```bash
upsc UPS-Central01@<your_pi_ip>
```

> **Troubleshooting:** An `"Access denied"` response indicates a password mismatch with `/etc/nut/upsd.users`. Connection timeouts usually mean TCP port `3493` is blocked by a firewall between the client and the Pi.
