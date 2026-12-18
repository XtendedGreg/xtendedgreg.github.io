---
title: "Raspberry Pi AI HAT+ 2 (Hailo-10H) PoE Edge AI Server Build"
description: "Install Hailo-10H drivers, build hailo-ollama, deploy Open WebUI via Docker, pull local LLM models, and configure a systemd service to auto-start on boot on a Raspberry Pi 5."
pubDate: 2026-02-03
topic: ai-and-llms
tags: ["raspberry-pi-5", "hailo-10h", "ai-hat-plus-2", "ollama", "open-webui", "docker", "edge-ai", "systemd"]
type: project-guide
difficulty: intermediate
sourceType: github-repo
youtubeId: NXKM3wsw4Ow
githubRepo: XtendedGreg/raspberrypi-hailo-10
hardware: ["Raspberry Pi 5 (8GB)", "Raspberry Pi AI HAT+ 2 (Hailo-10H, 40 TOPS)", "Active Cooler + HAT Heatsink", "PoE+ HAT (optional)"]
series:
  id: pi-edge-ai
  title: "Edge AI on Raspberry Pi 5"
  part: 2
  total: 2
featured: true
---

The **Raspberry Pi AI HAT+ 2** featuring the **Hailo-10H** (40 TOPS, 8 GB onboard RAM) turns a Raspberry Pi 5 into a quiet, low-power, subscription-free local LLM server. This guide walks through the full driver install, building `hailo-ollama` from `hailo_model_zoo_genai`, connecting **Open WebUI** in Docker, downloading models, and enabling auto-start at boot with `systemd`.

## Prerequisites

- **Board:** Raspberry Pi 5 (8 GB RAM recommended).
- **Accelerator:** Raspberry Pi AI HAT+ 2 (Hailo-10H / 40 TOPS).
- **Cooling (Mandatory):** Official Raspberry Pi Active Cooler plus the AI HAT heatsink installed.
- **OS:** Raspberry Pi OS Bookworm (64-bit).

## 1. Upgrade OS & Enable PCIe Gen 3

Update packages and bump the PCIe link speed to Gen 3 for maximum NPU throughput:

```bash
sudo apt update
sudo apt upgrade -y
sudo raspi-config
```

Navigate to **Advanced Options → PCIe Speed → Gen 3**, then reboot.

## 2. Install Hailo-10H Drivers

```bash
sudo apt install -y hailo-h10-all
hailortcli fw-control identify
```

Confirm the command identifies the Hailo-10H device cleanly before moving on.

## 3. Build `hailo-ollama` from Source

Install the build toolchain and compile `hailo_model_zoo_genai`:

```bash
sudo apt install -y git cmake g++ wget libssl-dev libcurl4-openssl-dev

cd ~
git clone https://github.com/hailo-ai/hailo_model_zoo_genai.git

cd ~/hailo_model_zoo_genai/
mkdir build && cd build
cmake -DCMAKE_BUILD_TYPE=Release ..
cmake --build . -j4
```

Copy the compiled server binary, config, and model directory into their runtime locations under your home folder:

```bash
cd ~/hailo_model_zoo_genai/genai/build

# Binary
mkdir -p ~/.local/bin
cp ./src/apps/server/hailo-ollama ~/.local/bin/

# Config
mkdir -p ~/.config/hailo-ollama/
cp ../config/hailo-ollama.json ~/.config/hailo-ollama/

# Models
mkdir -p ~/.local/share/hailo-ollama
cp -r ../models/ ~/.local/share/hailo-ollama

# Add to PATH for the current session
export PATH=$HOME/.local/bin:$PATH
```

Test-launch `hailo-ollama` in the foreground (press `Ctrl+C` to stop):

```bash
hailo-ollama
```

## 4. Install Docker & Open WebUI

Install Docker and add your user to the `docker` group:

```bash
curl -sSL https://get.docker.com | sh
sudo usermod -aG docker $USER
```

Launch **Open WebUI** using host networking so it talks directly to `hailo-ollama` on `http://127.0.0.1:8000`:

```bash
sudo docker run -d \
  --network=host \
  -e OLLAMA_BASE_URL=http://127.0.0.1:8000 \
  -v open-webui:/app/backend/data \
  --name open-webui \
  --restart always \
  ghcr.io/open-webui/open-webui:main

hailo-ollama
```

Open `http://127.0.0.1:8080` in your browser and create a local login (the account stays strictly local, so the email does not need to be real).

## 5. List & Pull Hailo Models

Query the available `.hef`-compiled LLM list from `hailo-ollama`:

```bash
curl --silent http://localhost:8000/hailo/v1/list
```

Pull any model returned by the list:

```bash
curl http://localhost:8000/api/pull \
  -H "Content-Type: application/json" \
  -d '{ "model": "qwen2.5-coder:1.5b" }'
```

Repeat with additional models as needed, then reboot.

## 6. Auto-Start on Boot with `systemd`

The companion repository provides `/usr/local/bin/hailo-server` and `hailo-server.service` to start both Open WebUI and `hailo-ollama` automatically with logging to `/var/log/hailo-server/hailo-server.log`:

```bash
sudo apt install -y git
cd ~
git clone https://github.com/XtendedGreg/raspberrypi-hailo-10.git
cd raspberrypi-hailo-10/root

sudo cp usr/local/bin/hailo-server /usr/local/bin/
sudo chmod +x /usr/local/bin/hailo-server

sudo cp etc/systemd/system/hailo-server.service /etc/systemd/system/
sudo chmod +x /etc/systemd/system/hailo-server.service
sudo sed -i "s/\[USER\]/$USER/g" /etc/systemd/system/hailo-server.service

sudo systemctl enable hailo-server.service
sudo systemctl start hailo-server.service
```

Inside `/usr/local/bin/hailo-server`, `HAILO_MONITOR=1` is exported, Open WebUI is created or started, and `hailo-ollama` output is teed to `/var/log/hailo-server/hailo-server.log`:

```bash
export HAILO_MONITOR=1
export PATH=$HOME/.local/bin:$PATH
hailo-ollama 2>&1 | tee -a /var/log/hailo-server/hailo-server.log
```

## Updating & Monitoring

Pull updates from the repository and reload `systemd`:

```bash
cd ~/raspberrypi-hailo-10/root
git pull
sudo cp usr/local/bin/hailo-server /usr/local/bin/
sudo chmod +x /usr/local/bin/hailo-server
sudo cp etc/systemd/system/hailo-server.service /etc/systemd/system/
sudo sed -i "s/\[USER\]/$USER/g" /etc/systemd/system/hailo-server.service
sudo systemctl daemon-reload
sudo systemctl restart hailo-server.service
```

Monitor service health and live logs:

```bash
sudo systemctl status hailo-server.service
tail -f /var/log/hailo-server/hailo-server.log
```
