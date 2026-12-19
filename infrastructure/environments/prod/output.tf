output "server_ipv4" {
  value = module.server.ipv4
}

output "admin_address" {
  value = module.dns.admin_address
}

output "gallery_address" {
  value = module.dns.gallery_address
}

output "portfolio_address" {
  value = module.dns.portfolio_address
}

output "storage_bucket" {
  value = module.storage.bucket_name
}

output "storage_endpoint" {
  value = module.storage.endpoint
}
