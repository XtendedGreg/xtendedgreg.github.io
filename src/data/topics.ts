import type { TopicId } from '../content.config';

export interface TopicPlaylist {
  id: string;
  title: string;
}

export interface TopicMeta {
  id: TopicId;
  name: string;
  shortName: string;
  description: string;
  accentDark: string;
  accentLight: string;
  iconPath: string;
  playlists: TopicPlaylist[];
}

export const TOPICS: TopicMeta[] = [
  {
    id: 'ai-and-llms',
    name: 'AI & Local LLMs',
    shortName: 'AI & LLMs',
    description:
      'Edge AI accelerators (Hailo-8 & Hailo-10H), local LLM containers with Ollama & llama.cpp, audio-reactive visualization, and AI theory essays.',
    accentDark: '#f5c842',
    accentLight: '#8a6200',
    iconPath:
      'M12 2a3 3 0 0 1 3 3v1h1a3 3 0 0 1 3 3v1h1a2 2 0 1 1 0 4h-1v1a3 3 0 0 1-3 3h-1v1a3 3 0 1 1-6 0v-1H8a3 3 0 0 1-3-3v-1H4a2 2 0 1 1 0-4h1V9a3 3 0 0 1 3-3h1V5a3 3 0 0 1 3-3Zm-3 8a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm6 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm-5 5.5h4',
    playlists: [{ id: 'PL7yOr8qSSURds0E3i09XTekjVEVJQTxU0', title: 'AI Exploration' }],
  },
  {
    id: 'alpine-linux',
    name: 'Alpine Linux',
    shortName: 'Alpine Linux',
    description:
      'Lightweight, diskless and disk-based Alpine Linux deployments: apk, lbu persistence, OpenRC services, TLS syslog, NUT UPS monitoring, NTP clocks, uCARP failover, and custom ISOs.',
    accentDark: '#26d0ce',
    accentLight: '#006582',
    iconPath: 'M12 3 2 19h20L12 3Zm0 4.8L17.6 17H6.4L12 7.8Z',
    playlists: [
      { id: 'PL7yOr8qSSURdD6p44-p6gsBB6W_P5VyFW', title: 'Alpine Linux Basics' },
      { id: 'PL7yOr8qSSUReItQ8GxyWp9Z5Zf3dZeGKB', title: 'Building with Linux' },
    ],
  },
  {
    id: 'docker-and-homelab',
    name: 'Docker & Homelab',
    shortName: 'Docker & Homelab',
    description:
      'Container base-image engineering, HLS restreaming containers, Proxmox VE homelab builds, Cloud-Init automation, and reliable self-hosted infrastructure.',
    accentDark: '#4da3ff',
    accentLight: '#1754a8',
    iconPath:
      'M3 13h4v4H3v-4Zm5 0h4v4H8v-4Zm5 0h4v4h-4v-4ZM8 8h4v4H8V8Zm5 0h4v4h-4V8Zm5.2 4.4c.9-.5 2.1-.6 3.1-.1-.2 1.2-.8 2.2-1.8 2.9-.8 2.6-3.1 4.8-7.4 4.8H6.5C3.5 20 2 18.2 2 15.8V15h16.2v-2.6Z',
    playlists: [
      { id: 'PL7yOr8qSSURd9hvvtcC1KJWZWTQCQ8LFW', title: 'Docker' },
      { id: 'PL7yOr8qSSURc_YZMBom0SYw4WbuO_FEoU', title: 'Proxmox' },
    ],
  },
  {
    id: 'raspberry-pi',
    name: 'Raspberry Pi & Edge',
    shortName: 'Raspberry Pi',
    description:
      'Single-board and microcontroller builds: RP2350 MQTT weather station, Pi 5 FFmpeg compilation, NVMe timelapse recorders, audio recorders, video clocks, and Python packaging.',
    accentDark: '#ff6b8a',
    accentLight: '#a61c42',
    iconPath:
      'M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm2 4v4h6V8H9Zm-1 7a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm4 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm4 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z',
    playlists: [{ id: 'PL7yOr8qSSURd3dbrxJGJ0O6TAcF4pYr2i', title: 'Raspberry Pi Projects' }],
  },
  {
    id: 'broadcast-and-av',
    name: 'Broadcast, Audio & Video',
    shortName: 'Broadcast & AV',
    description:
      'Mix-minus/mix-plus routing, audio consoles, A/V routers, signal flow documentation, FFmpeg webcam encoders, background music players, and production techniques.',
    accentDark: '#38d9a9',
    accentLight: '#0b6e56',
    iconPath:
      'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-4.9-2.9a7 7 0 0 0 0 9.8m9.8-9.8a7 7 0 0 1 0 9.8M4.3 4.3a11 11 0 0 0 0 15.4m15.4-15.4a11 11 0 0 1 0 15.4',
    playlists: [
      { id: 'PL7yOr8qSSURcw7Q64aNwq3zsADxP3mwv8', title: 'Audio Basics' },
      { id: 'PL7yOr8qSSUReXNuRhqzKsCSxCCu58j4HT', title: 'Broadcast Technology' },
      { id: 'PL7yOr8qSSURfVj4f4Aoe-gIKzawjn0j-N', title: 'Signal Flow' },
      { id: 'PL7yOr8qSSURcVUEkNrK5thPQum_1aEHjz', title: 'Video Equipment and Techniques' },
    ],
  },
  {
    id: 'hardware-and-maker',
    name: 'Hardware & Maker',
    shortName: 'Hardware & Maker',
    description:
      'Raspberry Pi Pico MicroPython rigs, LCD drivers, robotic pan-tilt camera control, quadrature encoders, appliance diagnostics/PSU repair, and bench builds.',
    accentDark: '#c084fc',
    accentLight: '#6b21a8',
    iconPath:
      'M9 3v2m6-2v2M9 19v2m6-2v2M3 9h2m-2 6h2m14-6h2m-2 6h2M7 7h10v10H7V7Zm3 3v4h4v-4h-4Z',
    playlists: [
      { id: 'PL7yOr8qSSURfq29hIlFk3YyNtAsaIGJ6U', title: 'ASMR Soldering' },
      { id: 'PL7yOr8qSSURclrVVKaM_PK2XlgiLHetF3', title: 'Technology for the Home' },
    ],
  },
];

export const TOPICS_BY_ID: Record<TopicId, TopicMeta> = Object.fromEntries(
  TOPICS.map((t) => [t.id, t])
) as Record<TopicId, TopicMeta>;
