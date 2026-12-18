---
title: "The 5MB Lie: Why Docker Alpine Is (and Isn't) the Answer"
description: "A practical breakdown of musl libc vs. glibc, BusyBox vs. GNU coreutils, Python wheel rebuilds, CVE counts, DNS quirks, and when to choose Alpine vs. Debian-slim for Docker containers."
pubDate: 2026-09-25
topic: docker-and-homelab
tags: ["docker", "alpine-linux", "musl", "glibc", "containers", "security", "cve"]
type: deep-dive
difficulty: intermediate
sourceType: video-guide
youtubeId: qcb7tElcICA
relatedVideos:
  - id: N5zdzuFYFKw
    title: "Image Size Matters: Right vs. Small #shorts"
featured: true
---

The headline pitch for Alpine Linux container images is seductive: **~5 MB base size**, minimal attack surface, and **near-zero CVEs** compared to ~80–125 MB Debian-slim or Ubuntu images. Yet that 5 MB figure is only half the story.

This guide distills the engineering trade-offs behind `musl libc` vs. `glibc` and **BusyBox** vs. GNU coreutils so you can pick the right Docker base image deliberately instead of defaulting blindly to `-alpine`.

## What Changes Under the Hood

| Component | Debian-Slim / Ubuntu | Alpine Linux |
| :--- | :--- | :--- |
| **C Library** | `glibc` | `musl libc` |
| **Dynamic Linker** | `ld-linux-*.so` | `ld-musl-*.so` |
| **Userland Tools** | GNU coreutils | BusyBox |
| **Package Manager** | `apt` / `dpkg` | `apk` |
| **Base Image Size** | ~80–125 MB | ~5 MB |

> **The One Rule That Matters:** `musl` is **not** binary-compatible with `glibc`-linked binaries. That's why running a precompiled Linux binary on Alpine throws confusing `"File not found"` errors—the executable exists, but its dynamic loader (`ld-linux`) does not.

## When Alpine IS the Right Choice

- **Static Go binaries** built with `CGO_ENABLED=0`.
- **Static Rust builds** targeting `musl`.
- **C/C++ services compiled from source** inside a multi-stage Alpine builder (for example, the ~15 MB static `llama.cpp` image in [Running Local LLMs in Docker](/guides/running-local-llms-in-docker/)).
- **Minimal network appliances & proxies** where every dependency comes directly from Alpine's `apk` repositories.

## When Alpine Breaks (and Costs More Than It Saves)

- **Python data/ML stacks:** Most prebuilt `manylinux` wheels target `glibc`. On Alpine, `pip` falls back to compiling C extensions from source—often **3–10× slower** builds and dramatically larger final images after pulling compilers.
- **Node.js native addons (`node-gyp`):** Packages expecting `glibc` prebuilds fail to install or must compile inside the image.
- **Proprietary / vendor binaries:** Closed-source agents, drivers, and GPU/NPU toolkits almost exclusively ship `glibc` builds.
- **DNS & NSS quirks:** `musl` handles DNS resolution, search domains, and `nsswitch.conf` differently than `glibc`, which can surface subtle failures alongside environments using `systemd-resolved`.

## The CVE Reality Check

Comparing raw scanner output (`0 CVEs` vs. `28 CVEs`) misses operational context:

- A CVE inside an unused base-image utility is rarely exploitable in a locked-down container.
- Pulling `build-base`, `gcc`, and dev headers into Alpine—or spending four hours debugging a `musl` edge case at 2 AM—can negate both the size and security wins.
- **Better question:** Which base image gives you the smallest *total* risk and maintenance cost for the runtime you actually ship?

## Quick Decision Checklist

1. **Pure static binary (Go, Rust `musl`, custom static C/C++)?** → Use **Alpine** (or `scratch` / distroless).
2. **Python with scientific/ML wheels, Node with native modules, or vendor binaries?** → Use **Debian-slim** (or official Ubuntu/CUDA runtime).
3. **Want both speed and lean production images?** → Use a **multi-stage build**: compile in stage 1, copy only runtime artifacts into stage 2.

## Related Guides

- [Running Local LLMs in Docker: The 4 Decisions That Make or Break Your Setup](/guides/running-local-llms-in-docker/)
- [Alpine Linux on Raspberry Pi: Essential Commands, `apk`, and `lbu`](/guides/alpine-pi-02-essential-commands-and-lbu/)
