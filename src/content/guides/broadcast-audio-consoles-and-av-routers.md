---
title: "Audio Console Basics & Broadcast Audio/Video Routers Explained"
description: "Learn the core channel strip and bus functions of analog/digital audio mixers (demonstrated on a Behringer Xenyx QX1202USB) and how broadcast A/V routers evolved from physical patch bays."
pubDate: 2023-01-03
updatedDate: 2023-01-17
topic: broadcast-and-av
tags: ["broadcast", "audio-console", "mixer", "av-router", "patch-bay", "production"]
type: reference
difficulty: beginner
sourceType: video-guide
youtubeId: gXE4EuiuMvc
relatedVideos:
  - id: -wfar4qvsVs
    title: "What are audio and video routers for broadcast?"
hardware: ["Behringer Xenyx QX1202USB (example console)"]
series:
  id: broadcast-fundamentals
  title: "Broadcast Engineering Fundamentals"
  part: 2
  total: 3
---

Whether you work in radio, TV, film, theater, or live music, every production runs on two foundational tools: the **audio mixing console** (combining and shaping individual sources into destination buses) and, in larger facilities, the **audio/video router** (switching any source to any destination instantly without crawling behind racks with patch cables).

## Part 1: Audio Console Anatomy

Demonstrated on the **Behringer Xenyx QX1202USB**, the same functional blocks appear across virtually every analog and digital mixer:

1. **Input & Preamp (Gain / Trim):** Brings mic-level or weak line-level sources up to healthy nominal operating level before any processing.
2. **EQ (Equalization):** Shapes low, mid, and high frequencies to improve intelligibility or remove rumble and harshness.
3. **Aux / FX Sends:** Creates secondary sub-mixes independent of (or proportional to) the main mix—essential for stage monitors, effects, and [Mix-Minus feeds](/guides/broadcast-mix-minus-and-mix-plus/).
4. **Pan / Balance:** Places a mono signal inside the stereo Left/Right field.
5. **Mute & Solo / PFL:** Takes a channel out of the mix cleanly or previews it in headphones before putting it live.
6. **Channel Fader → Main Bus:** Sets each source's contribution to the master program output and headphone/control-room monitor section.

## Part 2: Broadcast Audio & Video Routers

Think of a **broadcast A/V router** as an automated, matrix-switched evolution of the classic **physical patch bay**:

- **Crosspoint Matrix:** Any input (studio camera, remote feed, announcer mic, server playback, encoder return) can be routed to any output (switcher, recorder, streaming encoder, multiviewer, air chain) with a button press or automation command.
- **Analog → SDI/AES → AoIP/Video-over-IP:** While the underlying transport changed from baseband copper to digital coax/fiber and networked IP streams (e.g., Dante, Livewire, SMPTE ST 2110), the core engineering goal remains identical: flexible, repeatable, documented signal switching.
- **Safety & Labels:** Routers only save time when destinations and sources use clear, consistent naming—and locks protect critical on-air paths from accidental switches.
