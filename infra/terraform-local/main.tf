resource "docker_network" "taskops" { name = "taskops-net" }
resource "docker_image" "postgres" { name = "postgres:15" }
resource "docker_image" "backend" {
  name = "mini-taskops-backend:lab"
  build { context = "${path.module}/../../backend" }
}
resource "docker_image" "frontend" {
  name = "mini-taskops-frontend:lab"
  build { context = "${path.module}/../../frontend" }
}
resource "docker_container" "postgres" {
  name = "tf-taskops-postgres"
  image = docker_image.postgres.image_id
  networks_advanced { name = docker_network.taskops.name }
  env = ["POSTGRES_DB=taskops","POSTGRES_USER=taskops","POSTGRES_PASSWORD=taskops123"]
  ports { internal = 5432 external = 55432 }
}
resource "docker_container" "backend" {
  name = "tf-taskops-backend"
  image = docker_image.backend.image_id
  networks_advanced { name = docker_network.taskops.name }
  env = [
    "PORT=4100",
    "HOST=0.0.0.0",
    "DATABASE_URL=postgresql://taskops:taskops123@tf-taskops-postgres:5432/taskops",
    "CORS_ORIGIN=http://localhost:4200",
    "UPLOAD_DIR=/app/uploads",
    "MAX_FILE_SIZE_MB=5"
  ]
  ports { internal = 4100 external = 4100 }
  depends_on = [docker_container.postgres]
}
resource "docker_container" "frontend" {
  name = "tf-taskops-frontend"
  image = docker_image.frontend.image_id
  networks_advanced { name = docker_network.taskops.name }
  env = ["VITE_API_BASE_URL=http://localhost:4100"]
  ports { internal = 4200 external = 4200 }
  depends_on = [docker_container.backend]
}
