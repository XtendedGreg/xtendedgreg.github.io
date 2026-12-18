---
title: "Automated Proxmox Cloud-Init OS Image Installer"
description: "Provision Ubuntu, Alpine, Arch, Kali, or Fedora VMs on Proxmox VE in one command using official cloud images and automated Cloud-Init YAML snippets."
pubDate: 2025-05-12
topic: docker-and-homelab
tags: ["proxmox", "cloud-init", "virtualization", "bash", "homelab", "automation"]
type: project-guide
difficulty: intermediate
sourceType: github-repo
youtubeId: fBK00EUrMIo
githubRepo: XtendedGreg/cloud-init-image-installer-for-proxmox
hardware: ["Proxmox VE Node", "local-btrfs or LVM-thin Storage", "vmbr0 Bridge"]
series:
  id: proxmox-homelab
  title: "Proxmox VE Homelab Infrastructure"
  part: 2
  total: 2
featured: true
---

Clicking through ISO installers every time you spin up a new VM gets old fast. `cloud-init.sh` automates downloading the latest official cloud image for **Ubuntu, Alpine, Arch, Kali, or Fedora**, resizing the disk, importing it into Proxmox VE, configuring networking and storage, and injecting your user account and SSH public key via Cloud-Init.

## Prerequisites

Install the helper packages directly in your Proxmox node shell:

```bash
sudo apt -y install wget html-xml-utils p7zip libguestfs-tools
```

Grab the script from the companion repository and make it executable:

```bash
wget -O cloud-init.sh https://raw.githubusercontent.com/XtendedGreg/cloud-init-image-installer-for-proxmox/main/cloud-init.sh
chmod +x cloud-init.sh
```

## Command Syntax

```bash
./cloud-init.sh <OS> <VMID> [Drive Size] [Network] [Storage] [Username] [SSH Key File]
```

| Argument | Required | Default | Notes |
| :--- | :--- | :--- | :--- |
| **`OS`** | Yes | — | One of `ubuntu`, `alpine`, `arch`, `kali`, or `fedora`. |
| **`VMID`** | Yes | — | Unused integer VM ID in Proxmox. |
| **`Drive Size`** | No | `+32G` | Absolute (e.g. `32G`) or relative (e.g. `+32G`) size. |
| **`Network`** | No | `vmbr0` | Proxmox bridge interface to attach to the VM. |
| **`Storage`** | No | `local-btrfs` | Storage pool for the VM disk, imported image, and Cloud-Init YAML snippet. |
| **`Username`** | No | OS name | Login username provisioned inside the VM. |
| **`SSH Key File`** | No | `.ssh/authorized_keys` | If omitted and default is missing, no key is injected. If an explicit path doesn't exist, the script exits. |

## Usage Examples

Spin up a fresh Ubuntu VM with ID `500` and expand its root disk by 32 GB using defaults for bridge, storage, user, and SSH key:

```bash
./cloud-init.sh ubuntu 500 +32G
```

Pass empty strings (`''`) to keep defaults for earlier positional arguments while customizing later ones—for example, using `local-lvm` storage and a specific username/key:

```bash
./cloud-init.sh alpine 510 16G vmbr0 local-lvm ops ~/.ssh/id_ed25519.pub
```

## Operational Notes & Caveats

- **Runtime downloads:** Cloud images are fetched directly from each upstream distribution's official release servers at runtime.
- **Storage snippets:** Verify that your target Proxmox storage pool has **Snippets** content enabled if you supply custom Cloud-Init YAML snippets.
- **VMID collision check:** Choose an unused VMID before running the installer so you never collide with an existing guest.
- **Disclaimer:** Software is provided as-is; always inspect scripts before running them on a production Proxmox cluster.

## Related Guides

- [Building a Proxmox VE Homelab Server from the Ground Up](/guides/building-a-proxmox-homelab-server/)
- [Upgrading Alpine Linux OS on x86_64 & Raspberry Pi](/guides/alpine-linux-os-updater-script/)
