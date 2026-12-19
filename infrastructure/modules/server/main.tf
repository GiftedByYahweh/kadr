terraform {
  required_providers {
    hcloud = {
      source = "hetznercloud/hcloud"
    }
  }
}

locals {
  name              = "${var.project_name}-${var.env}"
  any_ip            = ["0.0.0.0/0", "::/0"]
  inbound_tcp_ports = ["22", "80", "443"]
}

resource "hcloud_ssh_key" "admin" {
  name       = "${local.name}-admin"
  public_key = var.admin_ssh_public_key
}

resource "hcloud_firewall" "server" {
  name = local.name

  dynamic "rule" {
    for_each = local.inbound_tcp_ports
    content {
      direction  = "in"
      protocol   = "tcp"
      port       = rule.value
      source_ips = local.any_ip
    }
  }

  rule {
    direction  = "in"
    protocol   = "udp"
    port       = "443"
    source_ips = local.any_ip
  }
}

resource "hcloud_server" "app" {
  name         = local.name
  image        = var.image
  server_type  = var.server_type
  location     = var.location
  ssh_keys     = [hcloud_ssh_key.admin.id]
  firewall_ids = [hcloud_firewall.server.id]
  user_data = templatefile("${path.module}/cloud-init.yaml", {
    deploy_user       = var.deploy_user
    deploy_public_key = var.deploy_ssh_public_key
    app_dir           = var.app_dir
  })

  public_net {
    ipv4_enabled = true
    ipv6_enabled = true
  }

  lifecycle {
    ignore_changes = [user_data, ssh_keys]
  }
}
