variable "project_name" {
  type = string
}

variable "env" {
  type = string
}

variable "location" {
  type        = string
  description = "Hetzner location (fsn1, nbg1, hel1)"
}

variable "server_type" {
  type        = string
  description = "Hetzner server type, see the Hetzner Cloud console price list"
}

variable "image" {
  type    = string
  default = "ubuntu-24.04"
}

variable "admin_ssh_public_key" {
  type        = string
  description = "Public key for root access"
}

variable "deploy_ssh_public_key" {
  type        = string
  description = "Public key GitHub Actions uses to deploy"
}

variable "deploy_user" {
  type    = string
  default = "deploy"
}

variable "app_dir" {
  type    = string
  default = "/opt/kadr"
}
