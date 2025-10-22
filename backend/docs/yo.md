B1: Tải docker desktop, mongoDB Compass
B2: Pull docker image :
+ Mở docker desktop
+ Chạy câu lệnh
Docker-compose up -d

![aaa](./images/docker-compose.png)
![aaa](./images/docker-desktop.png)

B3: Kết nối mongDB image với mongoDB compass
Mở mongoDB Compass

![aaa](./images/mongodb-compass.png)

Add new connection

![aaa](./images/new-connection.png)

Set URL là: mongodb://root:123456@localhost:27017/
Save and connect

![aaa](./images/save-and-connect.png)