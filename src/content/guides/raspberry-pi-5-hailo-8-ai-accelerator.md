---
title: "Real-Time Edge AI on Raspberry Pi 5 with the Hailo-8 Accelerator"
description: "Set up the Hailo-8 M.2 AI coprocessor (up to 26 TOPS) on Raspberry Pi 5 for fast, private, offline computer vision and real-time inference."
pubDate: 2025-10-06
topic: ai-and-llms
tags: ["raspberry-pi-5", "hailo-8", "edge-ai", "computer-vision", "npu", "pcie"]
type: project-guide
difficulty: beginner
sourceType: github-repo
youtubeId: 6sSZ80Nt0ik
githubRepo: XtendedGreg/raspberrypi-hailo-8
hardware: ["Raspberry Pi 5", "Hailo-8 M.2 AI Accelerator (26 TOPS)", "PCIe M.2 HAT / AI HAT+"]
series:
  id: pi-edge-ai
  title: "Edge AI on Raspberry Pi 5"
  part: 1
  total: 2
featured: true
---

Running neural networks purely on a Raspberry Pi CPU quickly pegs all four cores and tanks frame rates. Pairing a **Raspberry Pi 5** with a dedicated **Hailo-8 AI Accelerator** (up to **26 TOPS**) offloads inference over PCIe so the Pi's CPU stays free for capture, logic, networking, and rendering.

## Why Edge AI on Hailo-8?

- **Fast:** Dedicated M.2 silicon delivers up to 26 Trillion Operations Per Second (TOPS) for real-time object detection, pose estimation, and segmentation on live video streams.
- **Private:** Video frames and sensor data never leave your local network or hit a cloud endpoint.
- **Efficient:** Low power draw compared to discrete GPUs makes it well suited for always-on homelabs, robotics, and battery-powered builds.
- **Reliable:** Inference continues working normally without internet connectivity.

## Quick Setup on Raspberry Pi OS

Thanks to official Raspberry Pi and Hailo packaging, installing the entire driver, runtime, and CLI stack takes just a few commands:

```bash
# 1. Update system packages
sudo apt update && sudo apt upgrade -y

# 2. Install the full Hailo software stack
sudo apt install -y hailo-all

# 3. Reboot to load the kernel modules and firmware
sudo reboot
```

After rebooting, verify that the accelerator is detected over PCIe:

```bash
hailortcli fw-control identify
```

> **Tip:** For best bandwidth over the Raspberry Pi 5 PCIe ribbon connector, enable **PCIe Gen 3** via `sudo raspi-config` (**Advanced Options → PCIe Speed → Gen 3**) and make sure your Pi has adequate active cooling.

## Running Example Applications

Once `hailo-all` is installed, clone Hailo's official Raspberry Pi 5 examples repository to test object detection, segmentation, and GStreamer camera pipelines:

```bash
git clone https://github.com/hailo-ai/hailo-rpi5-apps.git
cd hailo-rpi5-apps
```

Follow the setup script inside `hailo-rpi5-apps` to fetch pre-compiled `.hef` vision models and run live USB or CSI camera demos.

## What's Inside the Companion Repository

The [XtendedGreg/raspberrypi-hailo-8](https://github.com/XtendedGreg/raspberrypi-hailo-8) repository also includes:

- **`Hailo-8 AI Accelerator for Raspberry Pi 5 - Presentation.html`** — a standalone browser slideshow covering technology overview, real-world use cases, and setup steps.
- **`Detailed Information on Edge AI and Hailo-8 Coprocessor on Raspberry Pi 5.md`** — an extended technical report diving into hardware architecture, performance characteristics, and software integration with references.

## Next Step: Local LLMs with Hailo-10H

The Hailo-8 excels at vision and CNN workloads, whereas the newer **Hailo-10H (AI HAT+ 2)** adds onboard RAM and `hailo-ollama` support for generative LLMs. Continue to Part 2 of this series: [Raspberry Pi AI HAT+ 2 (Hailo-10H) PoE Edge AI Server Build](/guides/raspberry-pi-5-hailo-10h-ai-hat-2/).
