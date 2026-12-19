terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.5"
    }
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "~> 1.72"
    }
  }
  required_version = ">= 1.8.2"
}

module "server" {
  source = "../../modules/server"

  project_name          = var.project_name
  env                   = var.env
  location              = var.server_location
  server_type           = var.server_type
  admin_ssh_public_key  = var.admin_ssh_public_key
  deploy_ssh_public_key = var.deploy_ssh_public_key
}

module "dns" {
  source = "../../modules/dns"

  domain          = var.domain
  hostname_prefix = var.project_name
  ipv4            = module.server.ipv4
  ipv6            = module.server.ipv6
}

module "storage" {
  source = "../../modules/storage"

  project_name = var.project_name
  env          = var.env
  account_id   = var.account_id
  location     = var.storage_location
  cors_origins = [
    "https://${module.dns.admin_address}",
    "https://${module.dns.gallery_address}",
  ]
}
