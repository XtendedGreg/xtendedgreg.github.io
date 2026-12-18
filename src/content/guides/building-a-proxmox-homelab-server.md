---
title: "Building a Proxmox VE Homelab Server from the Ground Up"
description: "Complete hardware parts list, assembly notes, and initial Proxmox VE installation walkthrough for a quiet 16-core/32-thread Ryzen 9 homelab virtualization server."
pubDate: 2025-03-03
topic: docker-and-homelab
tags: ["proxmox", "homelab", "ryzen", "virtualization", "nvme", "hardware", "pc-build"]
type: project-guide
difficulty: beginner
sourceType: video-guide
youtubeId: 00YjgkROx7Y
hardware: ["MinisForum BD795i SE (Ryzen 9 7945HX, 16C/32T)", "96GB DDR5 5200MHz SODIMM", "2× 2TB WD Black SN850X NVMe", "MSI GTX 1660 Ventus XS 6G OC"]
series:
  id: proxmox-homelab
  title: "Proxmox VE Homelab Infrastructure"
  part: 1
  total: 2
---

A single compact virtualization server can replace a noisy rack of older boxes while running dozens of lightweight VMs, Docker hosts, and test labs simultaneously. This guide documents the exact **not-sponsored** hardware build used for the XtendedGreg homelab **Proxmox VE** host, along with setup steps to get your first guests running cleanly.

## Bill of Materials (Exact Build Parts)

| Component | Part Selected | Why It Fits a Homelab |
| :--- | :--- | :--- |
| **Motherboard + CPU** | **MinisForum BD795i SE** Mini-ITX w/ **AMD Ryzen 9 7945HX** (16C / 32T) | Huge core density and low idle power in a tiny ITX footprint. |
| **Memory** | **96 GB (2×48 GB) Corsair Vengeance DDR5 5200 MHz SODIMM** | Plenty of headroom for VMs, ZFS/Btrfs caching, and local AI testing. |
| **Storage** | **2× 2 TB Western Digital Black SN850X NVMe SSDs** | Fast mirrored storage for VM disks, containers, and ISO/Cloud-Init templates. |
| **GPU** | **MSI GeForce GTX 1660 Ventus XS 6G OC** | Handles local CUDA LLM tests, video encoding, and GPU passthrough experiments. |
| **Power Supply** | **ASUS TUF Gaming 750W 80+ Gold PSU** | Quiet fan curve and comfortable efficiency headroom. |
| **Case** | **Cooler Master MasterBox Q300L** Micro-ATX Tower | Compact, easy airflow, inexpensive, and plenty of room for the GPU. |
| **Cooling Fan** | **Noctua NF-A12x25 PWM Fan** | Whisper-quiet static pressure airflow over the heatsink and NVMe drives. |

## Initial Proxmox VE Setup Checklist

1. **BIOS / UEFI checks:** Enable AMD virtualization (**SVM Mode**), **IOMMU** (for future GPU/PCIe passthrough), and verify both NVMe drives and all 96 GB of DDR5 RAM are detected at expected speeds.
2. **Flash Proxmox VE ISO** to a USB drive using BalenaEtcher, Rufus, or `dd`, then boot from USB.
3. **Configure mirrored storage:** Choose your preferred mirrored filesystem (ZFS RAID1 or Btrfs) across the two 2 TB NVMe SSDs for drive-failure resilience.
4. **Assign a static management IP** on `vmbr0`, set a clean FQDN and timezone, and finish installation.
5. **Post-install node housekeeping:** Update packages via the Proxmox Web UI (`https://<node-ip>:8006`) or SSH shell and configure your storage pool content types (including **Snippets** for Cloud-Init YAML files).

## Next Step: Automated Cloud-Init VMs

Once your Proxmox node is online, automate spinning up Ubuntu, Alpine, Arch, Kali, or Fedora guests in seconds with Part 2 of this series: [Automated Proxmox Cloud-Init OS Image Installer](/guides/proxmox-cloud-init-image-installer/).
