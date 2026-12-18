---
title: "Building a Docker HLS Audio Restreaming Container (2-Part Deep Dive)"
description: "Containerize an audio stream restreamer that ingests an existing Icecast/SHOUTcast/HTTP stream and republishes it as HTTPS-friendly HLS segments using FFmpeg and NGINX."
pubDate: 2024-02-11
updatedDate: 2024-02-12
topic: docker-and-homelab
tags: ["docker", "hls", "nginx", "ffmpeg", "audio", "streaming", "ssl", "radio"]
type: project-guide
difficulty: intermediate
sourceType: video-guide
youtubeId: xMO6wyVgnYg
relatedVideos:
  - id: QzG_cTRojzM
    title: "Docker: HLS Audio Restreaming Container - Part 2 - The Revelation"
hardware: ["Docker Host (Linux/Homelab)", "Source Audio Stream URL"]
---

Upgrading a non-profit radio station's legacy HTTP audio stream to work seamlessly over **SSL/HTTPS** with modern browsers and mobile players is a classic broadcast engineering headache. This two-part exploration prototypes a Docker container that pulls an existing live audio stream, segments it into **HLS (HTTP Live Streaming)** playlists with **FFmpeg**, and serves the `.m3u8` and `.ts`/`.aac` segments through **NGINX**.

## Why HLS Restreaming?

- **Modern browser & iOS compatibility:** HLS plays natively in Safari and via `hls.js` across Chrome, Firefox, and Edge over standard HTTPS (`443`).
- **CDN & reverse-proxy friendly:** Because HLS consists of static, short-lived HTTP files (`.m3u8` manifest + small audio chunks), NGINX and caching proxies handle high listener concurrency effortlessly.
- **Clean separation from encoders:** The upstream station encoder stays untouched while the container translates the feed into HLS.

## Container Architecture

1. **Ingest & Segmenter (`ffmpeg`):** Pulls the source HTTP/Icecast stream with `-c:a copy` (or AAC transcode if the source isn't AAC/MP3 compatible) and outputs rolling HLS segments to a shared directory (ideally RAM-backed `/dev/shm` or `tmpfs` to avoid SSD wear).
2. **HTTP Delivery (`nginx`):** Serves the HLS directory with proper MIME types, CORS headers (so web players on different domains can fetch chunks), and cache headers tailored for live playlists (`Cache-Control: no-cache` on `.m3u8`).
3. **TLS Termination:** Place a reverse proxy (NGINX/Caddy/Traefik) in front of the container so the public HTTPS endpoint stays decoupled from segment generation.

## Starter FFmpeg HLS Command Pattern

```bash
ffmpeg -re -i "http://your-source-stream-url:8000/stream" \
  -vn -c:a aac -b:a 128k -ar 48000 -ac 2 \
  -f hls \
  -hls_time 4 \
  -hls_list_size 6 \
  -hls_flags delete_segments+append_list \
  -hls_segment_filename "/var/www/hls/seg_%03d.ts" \
  /var/www/hls/stream.m3u8
```

- `-hls_time 4` — targets 4-second chunks (balances latency vs. HTTP overhead).
- `-hls_list_size 6` — retains 6 segments in the rolling live playlist (~24 seconds buffer).
- `-hls_flags delete_segments` — removes expired segments automatically so disk/tmpfs usage stays flat.

## Essential NGINX Headers for Live Audio HLS

```nginx
location /hls/ {
    types {
        application/vnd.apple.mpegurl m3u8;
        video/mp2t ts;
    }
    root /var/www;
    add_header Access-Control-Allow-Origin * always;
    add_header Cache-Control "no-cache" always;
}
```

## Key Takeaways from Part 1 & Part 2

- **Part 1 (Initial Tests & Creating a Source):** Validate your upstream source format, codec, and reconnect behavior before layering NGINX and SSL on top.
- **Part 2 (The Revelation):** Simplify the container pipeline—keep the segment directory on ephemeral memory (`tmpfs`), inspect how browsers buffer live `.m3u8` updates, and verify clean reconnect recovery when the source stream drops momentarily.
