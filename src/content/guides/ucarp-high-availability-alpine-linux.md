---
title: "High Availability Failover with uCARP on Alpine Linux"
description: "Configure a virtual IP (VIP) failover cluster between two Alpine Linux nodes using uCARP so critical homelab and broadcast services stay online when a server drops."
pubDate: 2025-03-24
topic: alpine-linux
tags: ["alpine-linux", "ucarp", "high-availability", "failover", "networking", "homelab"]
type: project-guide
difficulty: intermediate
sourceType: video-guide
youtubeId: cw7KkY-SwKY
hardware: ["2× Alpine Linux Nodes (Raspberry Pi or VMs)", "Shared L2 LAN Segment"]
---

If a single reverse proxy, DNS server, or broadcast utility box goes down, everything depending on its IP breaks. **uCARP** implements the lightweight **Common Address Redundancy Protocol (CARP)** in user space on Linux, letting two or more **Alpine Linux** nodes share a single **Virtual IP (VIP)** and fail over automatically within seconds if the active node disappears.

## How uCARP Works

1. Both nodes keep their own **real IP** (e.g., `192.168.1.11` and `192.168.1.12`) on the same Layer-2 network.
2. They agree on a **Virtual Host ID (`-v`)**, a shared **password (`-p`)**, and a **Virtual IP (`-a`)** (e.g., `192.168.1.10`).
3. The node with the lowest **advertisement skew (`-k`)** or configured `--preempt` wins leadership and runs the `vip-up.sh` script to bind the VIP.
4. If heartbeat advertisements stop arriving from the active node, the backup node promotes itself and executes `vip-up.sh`, issuing a gratuitous ARP so switches update immediately.

## Setup on Alpine Linux

### 1. Install `ucarp` on Both Nodes

```sh
apk update
apk add ucarp iproute2
```

### 2. Create `vip-up.sh` and `vip-down.sh`

`/usr/local/bin/vip-up.sh`:

```sh
#!/bin/sh
ip addr add "$2/24" dev "$1"
```

`/usr/local/bin/vip-down.sh`:

```sh
#!/bin/sh
ip addr del "$2/24" dev "$1"
```

Make both executable:

```sh
chmod +x /usr/local/bin/vip-up.sh /usr/local/bin/vip-down.sh
```

### 3. Run uCARP (Primary vs. Backup)

**Node 1 (Primary):**

```sh
ucarp -i eth0 \
  -s 192.168.1.11 \
  -v 42 \
  -p "your-shared-secret" \
  -a 192.168.1.10 \
  -u /usr/local/bin/vip-up.sh \
  -d /usr/local/bin/vip-down.sh \
  -P -B
```

**Node 2 (Backup — raise `-k` skew or drop `-P`):**

```sh
ucarp -i eth0 \
  -s 192.168.1.12 \
  -v 42 \
  -p "your-shared-secret" \
  -a 192.168.1.10 \
  -u /usr/local/bin/vip-up.sh \
  -d /usr/local/bin/vip-down.sh \
  -k 100 -B
```

### 4. Test Failover

1. Continuously ping the VIP (`192.168.1.10`) from a third machine.
2. Disconnect or stop `ucarp` on Node 1.
3. Verify Node 2 logs promotion, binds `192.168.1.10`, and answers pings within a couple of seconds.
4. For diskless Alpine nodes, wrap the launch in an OpenRC service, run `lbu add /usr/local/bin/vip-*.sh`, and commit with `lbu commit -d`.

> **Tip:** uCARP handles the IP failover itself—if your service requires synchronized state (like database tables or uploaded files), pair it with replication or shared storage so the backup is always ready to take traffic.
