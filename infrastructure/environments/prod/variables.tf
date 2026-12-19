variable "project_name" {
  type    = string
  default = "kadr"
}

variable "env" {
  type    = string
  default = "prod"
}

variable "domain" {
  type        = string
  description = "Cloudflare zone the site runs on, e.g. example.com"
}

variable "account_id" {
  type        = string
  description = "Cloudflare account ID"
}

variable "cloudflare_api_token" {
  type        = string
  sensitive   = true
  description = "Cloudflare API token with R2 edit, zone read and DNS edit permissions"
}

variable "hcloud_token" {
  type        = string
  sensitive   = true
  description = "Hetzner Cloud project API token with read and write permissions"
}

variable "server_location" {
  type    = string
  default = "hel1"
}

variable "server_type" {
  type        = string
  description = "Hetzner server type, see the Hetzner Cloud console price list"
}

variable "admin_ssh_public_key" {
  type        = string
  description = "Your public key for root access"
}

variable "deploy_ssh_public_key" {
  type        = string
  description = "Public key GitHub Actions uses to deploy"
}

variable "storage_location" {
  type    = string
  default = "eeur"
}
