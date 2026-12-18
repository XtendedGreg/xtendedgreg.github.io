---
title: "Broadcast Audio Fundamentals: How Mix-Minus and Mix-Plus Work"
description: "Prevent destructive echo and feedback loops on live broadcasts, remote remotes, and studio-to-field links using Mix-Minus (N-1) and Mix-Plus audio routing."
pubDate: 2022-12-30
updatedDate: 2023-04-04
topic: broadcast-and-av
tags: ["broadcast", "audio", "mix-minus", "mix-plus", "n-1", "routing", "ifb"]
type: reference
difficulty: beginner
sourceType: video-guide
youtubeId: 7ETq4NdyYzc
relatedVideos:
  - id: OhHMx6KDjWM
    title: "How Mix-Minus and Mix-Plus Works (Concept Overview)"
series:
  id: broadcast-fundamentals
  title: "Broadcast Engineering Fundamentals"
  part: 1
  total: 3
featured: true
---

Anytime two audio locations talk to each other in real time—a studio anchor and a field reporter, a radio host and a Zoom guest, or a remote broadcast truck—sending someone's own voice back to them creates either distracting delayed slapback or a runaway **feedback / echo loop** that can ruin a live show. **Mix-Minus (`Mix-` / `N-1`)** and **Mix-Plus (`Mix+`)** solve that cleanly.

## Mix-Minus (`Mix-` / `N-1`)

A **Mix-Minus** feed sends a remote participant **everything in the program mix *minus* their own return signal**.

| Location | Receives | Sends Back |
| :--- | :--- | :--- |
| **Studio Mixer** | Field talent mic + local hosts + playback | **Mix-Minus:** Hosts + playback (*minus* Field feed) |
| **Field Mixer** | Studio return (hosts/playback) + field mic | **Mix-Minus:** Field mic (*minus* Studio return) |

> **Why BOTH sides need Mix-Minus:** Even if the studio properly removes the field feed, forgetting to apply Mix-Minus on the field mixer can bounce the studio's own audio straight back down the return path—causing echo for every host in the studio.

## Mix-Plus (`Mix+`)

Once Mix-Minus safely isolates each side from hearing itself, **Mix-Plus** selectively adds *local* or *off-air* elements (like producer **IFB / talkback**, cue audio, or local sidetone) *back into* a specific destination's headphone/return feed without putting those cues on the main on-air program bus.

## Golden Checklist Before Going Live

1. **Assign every remote caller/location its own dedicated mix-minus bus** (aux send, matrix, or digital console N-1).
2. **Verify pre-fader vs. post-fader:** Typically use **post-fader** if you want muted channels absent from the caller's ear, or verify your console's N-1 defaults deliberately.
3. **Check *both* ends** of a studio-to-field link—never assume the remote box is configured cleanly.
4. **Add producer cues/talkback via Mix-Plus** so off-air instructions reach talent ears without leaking into program air.

## Video Chapters (Comprehensive Example)

- `00:00` Introduction & Overview
- `00:54` Reviewing the Setup
- `01:49` Mix-Minus Explanation & Field Mixer Setup
- `02:42` Why Both Sides Need Mix-Minus
- `03:37` Mix-Minus on the Studio Mixer
- `04:45` Mix-Plus Concept & Applying Mix-Plus on Both Mixers
- `07:15` Conclusion
