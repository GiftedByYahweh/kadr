variable "domain" {
  type        = string
  description = "Cloudflare zone, e.g. example.com"
}

variable "hostname_prefix" {
  type        = string
  description = "Site addresses become <prefix>.<domain>, <prefix>-admin.<domain>, <prefix>-gallery.<domain>"
}

variable "ipv4" {
  type = string
}

variable "ipv6" {
  type = string
}
