# 🐳 Hướng dẫn Cài đặt MongoDB bằng Docker và Kết nối với MongoDB Compass

## ⚙️ Bước 1: Cài đặt phần mềm cần thiết

Trước tiên, bạn cần tải và cài đặt:

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [MongoDB Compass](https://www.mongodb.com/products/compass)

---

## 🧱 Bước 2: Pull và chạy Docker image

1. **Mở Docker Desktop**  
    

2. **Chạy lệnh sau trong terminal** để khởi tạo container MongoDB:

    ```bash
    docker-compose up -d
    ```
    Lệnh này sẽ chạy MongoDB container ở chế độ nền (-d = detached mode).

    ![Chạy docker-compose](./images/docker-compose.png)

    ![Mở Docker Desktop](./images/docker-desktop.png)
    
---

## 🗄️ Bước 3: Kết nối MongoDB container với MongoDB Compass

1. **Mở MongoDB Compass**

    ![Mở MongoDB Compass](./images/mongodb-compass.png)

2. **Thêm kết nối mới**

    Chọn **Add New Connection**

    ![Thêm kết nối mới](./images/new-connection.png)

3. **Cấu hình URL kết nối**

    Dán chuỗi kết nối sau:
    ```perl
    mongodb://root:123456@localhost:27017/
    ```

4. **Lưu và kết nối**

    Nhấn **Save and Connect** để hoàn tất.

    ![Lưu và kết nối](./images/save-and-connect.png)