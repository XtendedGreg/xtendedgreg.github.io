---
title: "Encrypted Remote Syslog Server with TLS on Alpine Linux"
description: "Centralize logs from Alpine Linux nodes and Raspberry Pis using rsyslog—starting with plain UDP 514 and hardening to TLS-encrypted TCP 6514 with OpenSSL certificates."
pubDate: 2023-12-04
topic: alpine-linux
tags: ["alpine-linux", "rsyslog", "tls", "openssl", "security", "logging", "lbu"]
type: project-guide
difficulty: intermediate
sourceType: github-repo
youtubeId: Nh8Up-d_8go
githubRepo: XtendedGreg/AlpineLinux-RemoteSyslog
hardware: ["Raspberry Pi (Alpine Linux)", "Client Linux Host(s)"]
---

Centralized logging keeps diskless Alpine Linux nodes from losing valuable diagnostics on reboot. This guide covers both a quick plaintext UDP (`514`) setup for testing and the full **TLS-encrypted TCP (`6514`)** configuration using your own Certificate Authority and `rsyslog-tls`.

> **Prerequisite:** Alpine Linux installed with working networking and `lbu` configured (see [Installation of Alpine Linux on Raspberry Pi](/guides/alpine-pi-01-installation-diskless-and-disk/)).

## Part 1: Basic UDP Setup (Quick Verification)

### Server

```sh
apk add rsyslog util-linux
```

Append to `/etc/rsyslog.conf`:

```text
module(load="imudp")
input(type="imudp" port="514")
```

Restart, enable on boot, test locally, and commit:

```sh
rc-service rsyslog restart
rc-update add rsyslog default
logger -n 127.0.0.1 -P 514 -T -d "Test Message"
tail /var/log/messages
lbu commit -d
```

### Client

```sh
apk add rsyslog util-linux
```

Append to `/etc/rsyslog.conf`:

```text
*.* @<your-syslog-server-IP>:514
```

Restart, enable, test, and commit:

```sh
rc-service rsyslog restart
rc-update add rsyslog default
logger "Test log from client"
lbu commit -d
```

Check `tail /var/log/messages` on the server to confirm delivery.

## Part 2: Hardened TLS Setup (TCP Port 6514)

Once plaintext forwarding works, upgrade to encrypted transport using `gtls` and a private CA.

### Server Certificates & Config

```sh
apk add rsyslog util-linux rsyslog-tls openssl

# 1. Generate CA key and self-signed certificate
openssl genrsa -out ca.key 4096
openssl req -x509 -new -nodes -key ca.key -sha256 -days 365 -out ca.pem

# 2. Generate server key, CSR, and sign with CA
openssl genrsa -out server.key 4096
openssl req -new -key server.key -out server.csr
openssl x509 -req -in server.csr -CA ca.pem -CAkey ca.key -CAcreateserial -out server.crt -days 365 -sha256

# 3. Install certificates
mkdir -p /etc/rsyslog.d/certs
cp ca.pem server.crt server.key /etc/rsyslog.d/certs
```

Add to `/etc/rsyslog.conf`:

```text
module(load="imtcp" StreamDriver.Name="gtls" StreamDriver.Mode="1" StreamDriver.Authmode="anon")
input(type="imtcp" port="6514")

# Specify paths to your certificates
global(DefaultNetstreamDriver="gtls")
global(DefaultNetstreamDriverCAFile="/etc/rsyslog.d/certs/ca.pem")
global(DefaultNetstreamDriverCertFile="/etc/rsyslog.d/certs/server.crt")
global(DefaultNetstreamDriverKeyFile="/etc/rsyslog.d/certs/server.key")
```

Apply and persist:

```sh
rc-service rsyslog restart
rc-update add rsyslog default
lbu commit -d
```

### Client Certificates & Config

On the client, generate its key and CSR:

```sh
apk add rsyslog util-linux rsyslog-tls openssl
openssl genrsa -out client.key 4096
openssl req -new -key client.key -out client.csr
cat client.csr
```

Copy `client.csr` to the server and sign it with your CA:

```sh
openssl x509 -req -in client.csr -CA ca.pem -CAkey ca.key -CAcreateserial -out client.crt -days 365 -sha256
```

Copy `client.crt` and `ca.pem` back to the client, then stage all three files:

```sh
mkdir -p /etc/rsyslog.d/certs
cp ca.pem client.crt client.key /etc/rsyslog.d/certs
```

Add to `/etc/rsyslog.conf` on the client:

```text
global(DefaultNetstreamDriverCAFile="/etc/rsyslog.d/certs/ca.pem")
global(DefaultNetstreamDriverCertFile="/etc/rsyslog.d/certs/client.crt")
global(DefaultNetstreamDriverKeyFile="/etc/rsyslog.d/certs/client.key")

action(
  type="omfwd"
  protocol="tcp"
  target="<your-syslog-server-IP>"
  port="6514"
  StreamDriver="gtls"
  StreamDriverMode="1"
  StreamDriverAuthMode="anon"
)
```

Restart, enable on boot, send a test message, and persist:

```sh
rc-service rsyslog restart
rc-update add rsyslog default
logger "TLS Test log from client"
lbu commit -d
```

Verify the encrypted test message appears in `/var/log/messages` on the syslog server.

> **Note:** Keep `ca.key` protected and off client nodes. Also remember that `lbu` only persists `/etc` by default—since certs live under `/etc/rsyslog.d/certs`, `lbu commit -d` automatically saves them.
