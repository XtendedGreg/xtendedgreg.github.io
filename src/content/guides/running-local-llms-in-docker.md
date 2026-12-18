---
title: "Running Local LLMs in Docker: The 4 Decisions That Make or Break Your Setup"
description: "Choose the right inference engine, CPU architecture, hardware accelerator, and container base image—plus copy-paste Dockerfiles and 4-way benchmark commands for Ryzen, GTX 1660, Raspberry Pi 5, and Hailo-10H."
pubDate: 2026-10-17
topic: ai-and-llms
tags: ["docker", "llm", "ollama", "llama-cpp", "alpine-linux", "hailo-10h", "cuda", "raspberry-pi-5"]
type: deep-dive
difficulty: intermediate
sourceType: github-repo
youtubeId: WaExFkVeoZM
relatedVideos:
  - id: 5ITyOxOapOs
    title: "Slow Docker LLM? Check for Hidden QEMU Emulation #shorts"
githubRepo: XtendedGreg/Running-Local-LLMs-in-Docker
hardware: ["AMD Ryzen 16C/32T + 96GB DDR5", "NVIDIA GTX 1660 (6GB)", "Raspberry Pi 5 (8GB)", "Hailo-10H NPU"]
featured: true
---

Running a local LLM in Docker looks like a single copy-paste command—until you move that container from an x86 PC to an ARM64 Raspberry Pi 5, hit a `CDI: no known GPU vendor found` crash, silently get throttled by QEMU CPU emulation, or watch a binary fail on Alpine Linux because of a `glibc` vs. `musl` mismatch.

This guide synthesizes the companion repository and video into a repeatable deployment checklist covering the four architectural decisions, host preparation, QEMU detection, a ~15 MB static Alpine `llama.cpp` Dockerfile, and the 4-quadrant live benchmark commands.

## The 4 Architectural Decisions

| Decision Axis | Option A (Plug & Play) | Option B (Lean & Custom) | Key Takeaway |
| :--- | :--- | :--- | :--- |
| **1. Inference Engine** | **Ollama** (Go wrapper + API) | **llama.cpp** (`llama-server` C/C++) | Ollama for speed of setup; `llama.cpp` for granular flags and minimal overhead. |
| **2. Hardware Target** | **x86_64 PC** (16C/32T Ryzen + 96GB DDR5) | **ARM64 SBC** (Raspberry Pi 5 8GB) | VRAM/DDR5 bandwidth rules on x86; memory bandwidth and PCIe lanes are the bottleneck on ARM. |
| **3. Acceleration** | **NVIDIA GTX 1660 (6GB CUDA)** (`--gpus all`) | **Hailo-10H NPU** (`--device /dev/hailo0` + `.hef`) | GGUF files run on CPUs/GPUs; Edge NPUs like the Hailo-10H require static W4A8 `.hef` compiled models. |
| **4. Base OS Image** | **Ubuntu / Debian-Slim** (`glibc`) | **Alpine Linux** (`musl` + static builds) | Alpine slashes image size to ~15 MB, but requires static compilation to avoid `glibc` dynamic linker crashes. |

## Host Environment & Driver Setup

### Rig A: x86_64 PC (Ubuntu 24.04 LTS / Debian 12)

Tested on a Minisforum 16-core / 32-thread AMD Ryzen system with 96 GB DDR5 RAM and an NVIDIA GTX 1660 (6 GB VRAM).

```bash
# 1. Update & install prerequisites
sudo apt update && sudo apt install -y curl git jq build-essential

# 2. Verify NVIDIA Drivers for GTX 1660 (6GB VRAM)
nvidia-smi

# 3. Install Docker Engine
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker

# 4. Install NVIDIA Container Toolkit (Required for --gpus all)
curl -fsSL https://nvidia.github.io/libnvidia-container/gpgkey | \
  sudo gpg --dearmor -o /usr/share/keyrings/nvidia-container-toolkit-keyring.gpg
curl -s -L https://nvidia.github.io/libnvidia-container/stable/deb/nvidia-container-toolkit.list | \
  sed 's#deb https://#deb [signed-by=/usr/share/keyrings/nvidia-container-toolkit-keyring.gpg] https://#g' | \
  sudo tee /etc/apt/sources.list.d/nvidia-container-toolkit.list

sudo apt update && sudo apt install -y nvidia-container-toolkit
sudo nvidia-ctk runtime configure --runtime=docker
sudo systemctl restart docker

# 5. Download the baseline Qwen 3.5 2B Q4_0 GGUF model
mkdir -p ~/llm-demo/models
curl -L https://huggingface.co/unsloth/Qwen3.5-2B-GGUF/resolve/main/Qwen3.5-2B-Q4_0.gguf \
  -o ~/llm-demo/models/qwen3.5-2b-q4_0.gguf
```

### Rig B: Raspberry Pi 5 (8 GB) + Hailo-10H NPU

Tested on Raspberry Pi OS 64-bit (Bookworm, `aarch64`) with PCIe Gen 3 enabled.

```bash
# 1. Enable PCIe Gen 3.0 for maximum NPU bandwidth
sudo raspi-config nonint do_pci_speed 1

# 2. Update OS, Kernel Headers & Install Hailo Stack
sudo apt update && sudo apt full-upgrade -y
sudo apt install -y linux-headers-rpi-2712 curl git jq hailo-all
sudo reboot

# 3. Verify Hailo-10H Hardware Detection after reboot
hailortcli fw-control identify

# 4. Install Docker Engine
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker

# 5. Download the baseline Qwen 3.5 2B Q4_0 GGUF model for ARM64 CPU testing
mkdir -p ~/llm-demo/models
curl -L https://huggingface.co/unsloth/Qwen3.5-2B-GGUF/resolve/main/Qwen3.5-2B-Q4_0.gguf \
  -o ~/llm-demo/models/qwen3.5-2b-q4_0.gguf
```

## Avoid the Silent QEMU Emulation Trap

Before blaming hardware for slow token generation, verify Docker is not silently emulating a foreign CPU architecture through `binfmt_misc` / QEMU:

```bash
# 1. Verify Host Kernel Architecture (x86_64 or aarch64)
uname -m

# 2. Check Docker Daemon Native Architecture
docker info | grep Architecture

# 3. Inspect the Image Manifest Architecture
docker inspect --format='{{.Os}}/{{.Architecture}}' ollama/ollama:latest

# 4. Verify QEMU isn't running during inference
ps aux | grep qemu
```

If `uname -m` and the image architecture do not match—or `qemu` shows up in `ps aux` during generation—pull or build a native image for the host architecture.

## Multi-Stage Static Alpine `llama.cpp` Dockerfile

Save this as `~/llm-demo/Dockerfile.alpine` on both your x86_64 PC and Raspberry Pi 5. It compiles `llama-server` statically against `musl libc` in stage 1 and copies only the resulting binary into a clean Alpine 3.21 runtime stage:

```dockerfile
# Stage 1: Compile static binary inside Alpine
FROM alpine:3.21 AS builder
RUN apk add --no-cache build-base cmake git linux-headers

WORKDIR /src
RUN git clone --depth 1 https://github.com/ggerganov/llama.cpp . && \
    cmake -B build \
      -DCMAKE_BUILD_TYPE=Release \
      -DBUILD_SHARED_LIBS=OFF \
      -DLLAMA_CURL=OFF \
      -DCMAKE_EXE_LINKER_FLAGS="-static" && \
    cmake --build build --config Release -j $(nproc) --target llama-server

# Stage 2: Copy ONLY the static binary into a fresh Alpine rootfs
FROM alpine:3.21
RUN apk add --no-cache libstdc++ libgcc curl jq
COPY --from=builder /src/build/bin/llama-server /usr/local/bin/llama-server

EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/llama-server", "--host", "0.0.0.0", "--port", "8080"]
```

Build the image:

```bash
cd ~/llm-demo
docker build -t local/llama-alpine:static -f Dockerfile.alpine .
```

## Avoid Skewed Ollama GPU Benchmarks

Two subtle defaults can make an Ollama CUDA container look slower than it really is:

1. **Thinking Mode Overhead:** In recent Ollama releases, `qwen3.5:2b-q4_0` defaults to thinking mode and ignores `/no_think` inside JSON payloads unless `"think": false` is supported and sent at the top level (or `--hidethinking` is used). While thinking, tokens stream into `.message.thinking` before visible `.message.content` starts.
2. **Cold VRAM Load & 32K KV-Cache Allocation:** Starting `ollama serve` inside a fresh container and immediately firing a prompt can trigger partial CPU fallback on a 6 GB card. Setting `OLLAMA_NUM_PARALLEL=1`, `num_ctx: 2048`, `"num_gpu": 99`, and warming up the model ensures 100% GPU offload before timing.

## 4-Quadrant Live Benchmark Commands

### Quadrant 1: Ryzen PC + GTX 1660 (6 GB CUDA) — Ollama

```bash
docker run --rm -it --gpus all \
  -v ollama:/root/.ollama \
  -e OLLAMA_NUM_PARALLEL=1 \
  -e OLLAMA_FLASH_ATTENTION=1 \
  --entrypoint /bin/sh \
  ollama/ollama:latest -c '
    export DEBIAN_FRONTEND=noninteractive
    command -v jq >/dev/null || (apt-get update -qq && apt-get install -y -qq curl jq >/dev/null 2>&1)
    ollama serve >/tmp/ollama.log 2>&1 &
    until curl -s http://127.0.0.1:11434/api/tags >/dev/null; do sleep 0.5; done
    curl -s http://127.0.0.1:11434/api/generate \
      -d '\''{"model":"qwen3.5:2b-q4_0","prompt":"hi","think":false,"options":{"num_ctx":2048,"num_gpu":99,"num_predict":1}}'\'' >/dev/null
    curl -s -N http://127.0.0.1:11434/api/generate \
      -d '\''{"model":"qwen3.5:2b-q4_0","prompt":"<|im_start|>user\nExplain how a TCP three-way handshake works in 3 concise bullet points.<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n","raw":true,"stream":true,"options":{"num_ctx":2048,"num_gpu":99,"temperature":0.2,"num_predict":300}}'\'' \
    | while IFS= read -r line; do
        [ -z "$line" ] && continue
        printf "%s" "$line" | jq -r -j "(.response // \"\"), (if .done == true then \"\n\nFINAL SPEED: \(((.eval_count / (.eval_duration / 1000000000)) * 100 | round) / 100) tok/s (\(.eval_count) tokens)\n\" else \"\" end)"
      done
  '
```

### Quadrant 2 & 3: Pure CPU (`local/llama-alpine:static`)

Set `-t 16` on the 16-core Ryzen PC (Quadrant 2) or `-t 4` on the Raspberry Pi 5 (Quadrant 3):

```bash
docker run --rm -it \
  -v ~/llm-demo/models:/models \
  --entrypoint /bin/sh \
  local/llama-alpine:static -c '
    /usr/local/bin/llama-server -m /models/qwen3.5-2b-q4_0.gguf \
      --host 127.0.0.1 --port 8080 -c 2048 -t 16 --reasoning-budget 0 >/tmp/server.log 2>&1 &
    until curl -s http://127.0.0.1:8080/health | grep -q "ok"; do sleep 0.5; done
    curl -s -N http://127.0.0.1:8080/v1/chat/completions \
      -H "Content-Type: application/json" \
      -d '\''{"messages":[{"role":"user","content":"Explain how a TCP three-way handshake works in 3 concise bullet points. /no_think"}],"stream":true,"stream_options":{"include_usage":true},"temperature":0.2,"max_tokens":300}'\'' \
    | while IFS= read -r line; do
        case "$line" in
          data:\ \{*)
            json="${line#data: }"
            printf "%s" "$json" | jq -r -j "((.choices[0].delta.content // \"\") + (.choices[0].delta.reasoning_content // \"\")), (if .timings.predicted_per_second then \"\n\nFINAL SPEED: \((.timings.predicted_per_second * 100 | round) / 100) tok/s (\(.timings.predicted_n) tokens)\n\" else \"\" end)"
            ;;
        esac
      done
  '
```

### Quadrant 4: Raspberry Pi 5 + Hailo-10H NPU (`hailo-ollama`)

```bash
bash -c '
  pgrep -f hailo-ollama >/dev/null || (nohup hailo-ollama >/tmp/hailo-ollama.log 2>&1 &)
  until curl -s http://127.0.0.1:8000/hailo/v1/list >/dev/null 2>&1; do sleep 0.5; done
  curl -s -N http://127.0.0.1:8000/api/chat \
    -H "Content-Type: application/json" \
    -d '\''{"model":"qwen2:1.5b","messages":[{"role":"user","content":"Explain how a TCP three-way handshake works in 3 concise bullet points."}],"stream":true}'\''
'
```

> **The `.hef` Catch:** Edge NPUs like the Hailo-10H cannot execute arbitrary GGUF files directly. Models must be pre-compiled to static W4A8 `.hef` graphs served via `hailo-ollama` (port `8000`).

## Video Chapters

- `0:00` Intro
- `0:44` The Docker AI "One-Liner" Trap
- `2:29` Decision 1: The Engine (Ollama vs. raw `llama.cpp`)
- `4:28` Decision 2: CPU Architecture & The Silent QEMU Emulation Trap
- `5:51` Decision 3: Hardware Acceleration (CUDA vs. Hailo-10H NPU & The `.hef` Catch)
- `8:56` Decision 4: Base Images (4 GB Ubuntu vs. 15 MB Static Alpine Linux Build)
- `10:40` 4-Way Live Benchmark
- `12:17` The 4-Point Deployment Checklist & Wrap-Up

## Related Guides

- [The 5MB Lie: Why Docker Alpine Is (and Isn't) the Answer](/guides/docker-alpine-the-5mb-lie/)
- [Raspberry Pi AI HAT+ 2 (Hailo-10H) PoE Edge AI Server Build](/guides/raspberry-pi-5-hailo-10h-ai-hat-2/)
- [Real-Time Edge AI on Raspberry Pi 5 with the Hailo-8 Accelerator](/guides/raspberry-pi-5-hailo-8-ai-accelerator/)
