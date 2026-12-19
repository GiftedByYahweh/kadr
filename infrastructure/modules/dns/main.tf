terraform {
  required_providers {
    cloudflare = {
      source = "cloudflare/cloudflare"
    }
  }
}

locals {
  auto_ttl = 1
  addresses = {
    admin     = "${var.hostname_prefix}-admin.${var.domain}"
    gallery   = "${var.hostname_prefix}-gallery.${var.domain}"
    portfolio = "${var.hostname_prefix}.${var.domain}"
  }
  hostnames = toset(values(local.addresses))
}

data "cloudflare_zone" "main" {
  filter = {
    name = var.domain
  }
}

resource "cloudflare_dns_record" "ipv4" {
  for_each = local.hostnames

  zone_id = data.cloudflare_zone.main.zone_id
  name    = each.value
  type    = "A"
  content = var.ipv4
  ttl     = local.auto_ttl
  proxied = false
}

resource "cloudflare_dns_record" "ipv6" {
  for_each = local.hostnames

  zone_id = data.cloudflare_zone.main.zone_id
  name    = each.value
  type    = "AAAA"
  content = var.ipv6
  ttl     = local.auto_ttl
  proxied = false
}
