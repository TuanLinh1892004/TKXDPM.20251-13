# PostgreSQL bằng Docker

## Setup
Cài trước **Docker Desktop** và **Docker Compose** (có sẵn trong docker desktop)

Trong file `docker-compose.yml` viết đoạn sau:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    container_name: postgres_local
    restart: always
    environment:
      POSTGRES_USER: myuser
      POSTGRES_PASSWORD: mypassword
      POSTGRES_DB: mydb
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

Chi tiết:

    `image`: Chạy container từ image PostgreSQL
    `restart: always`: Tự khởi động lại nếu bị tắt
    `environment`: Khởi tạo username, password, database
    `ports`: Map cổng 5432 của máy bạn → container
    `volumes`: Lưu dữ liệu để không bị mất khi stop container

---

## Khởi chạy PostgreSQL
Chạy lệnh:
```bash
docker-compose up -d
```
Kiểm tra container:
```bash
docker ps
```
Nếu thấy dòng:
```bash
postgres_local  ...  Up
```
→ PostgreSQL đã chạy thành công.

---

## Kết nối PostgreSQL từ máy bạn
Dùng thông tin:
```yaml
Host: localhost
Port: 5432
User: myuser
Pass: mypassword
Database: mydb
```

Sử dụng VS Code, cài extension **PostgreSQL (by Chris Kolkman)** → Add Connection → nhập đúng thông tin bên trên.

Truy cập vào shell container:
```bash
docker exec -it postgres_local bash
```

Vào PostgreSQL:
```bash
psql -U myuser -d mydb
```

Ví dụ tạo bảng:
```sql
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name TEXT,
  price INTEGER
);
```

---

## Dừng hoặc khởi động lại PostgreSQL
Dừng:
```bash
docker-compose down
```
Chạy lại:
```bash
docker-compose up -d
```
Xoá container & dữ liệu:
```bash
docker-compose down -v
```
---

## Backup và Restore Database
Backup:
```bash
docker exec -t postgres_local pg_dump -U myuser mydb > backup.sql
```
Khôi phục:
```bash
cat backup.sql | docker exec -i postgres_local psql -U myuser -d mydb
```

---

## Đổi password hoặc config khác
Chỉnh sửa phần:
```yaml
environment:
  POSTGRES_USER: myuser
  POSTGRES_PASSWORD: mypassword
  POSTGRES_DB: mydb
```
Sau đó chạy lại
```bash
docker-compose down
docker-compose up -d
```