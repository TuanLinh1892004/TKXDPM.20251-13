# 🐳 Hướng dẫn Cài đặt MongoDB bằng Docker và Kết nối với MongoDB Compass

## ⚙️ Bước 1: Cài đặt phần mềm cần thiết

Trước tiên, bạn cần tải và cài đặt:

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

Trong file `docker-compose.yaml` chèn đoạn sau
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:latest
    container_name: my-mongo
    restart: always
    environment:
      MONGO_INITDB_ROOT_USERNAME: root
      MONGO_INITDB_ROOT_PASSWORD: 123456
    ports:
      - "27017:27017"
    volumes:
      - ./mongo-data:/data/db
volumes:
  mongo-data:
```

---

## 🧱 Bước 2: Pull và chạy Docker image

1. **Mở Docker Desktop**  
    

2. **Chạy lệnh sau trong terminal** để khởi tạo container MongoDB:

    ```bash
    docker-compose up -d
    ```
    Lệnh này sẽ chạy MongoDB container ở chế độ nền (-d = detached mode).
    
---


3. **Cấu hình URL kết nối**

    Thêm đoạn sau vào `.env`
    ```perl
    MONGODB_URI=mongodb://root:123456@localhost:27017/
    ```
