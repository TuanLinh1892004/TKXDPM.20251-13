# Giải thích các modules

## Auth
Dùng để sinh access token và validate user.

Mỗi khi có action liên quan đến authorization, Nên có tag như sau:
```typescript
@UseGuards(JwtAuthGuard)
@Post('/update-user')
updateUser(@Req() req: any, @Body() body: any) {
    return this.userService.updateUser(req.user, body);
}
```

**@UseGuards(JwtAuthGuard)** sẽ gán thông tin user call api vào `req.user`. 

Hiện tại thông tin sẽ bao gồm các trường sau:
```typescript
export interface JwtPayload {
  email: string;
}
```

Ngoài ra module này có thêm chức năng login, sinh ra access token gửi lại cho user

---

## Mail
Module gửi mail, chỉ cần các trường trong [env](../.env.example) là hoạt động.

Lưu ý: Đừng leak cái **MAIL_PASS** của tôi

---

## User

Thực hiện các action crud user.

Role của user sẽ được lưu dạng `bitmask`, VD:
- user có role (admin = 0) thì roleBitmask của họ sẽ có bit thứ 0 là 1
- user có role (product manager = 1) thì roleBitmask của họ sẽ có bit thứ 1 là 1.

Các action sẽ notify tới mail của người dùng.

Password của người dùng sẽ được encode và lưu trong database

Tính năng reset password sẽ gửi link reset đến mail của user, và user ấn link thì sẽ reset password với phương thức GET, phương thức này không phù hợp lắm nhưng chạy được nên để tạm

---

## Product

Gồm 2 schema chính là `Manager` và `Product`
- Manager để lưu lịch sử thay đổi của product manager và số product đã xóa trong ngày
- Product gồm các schema con được phân bởi discriminator `type`

Module cho phép manager CRUD product, lưu lại các thao tác

Khi xóa product, mỗi batch không quá 10, mỗi ngày không quá 20

Manager có thể add stock với số âm, để có thể đưa quantity về 0 và xóa product

Manager nếu bị block hoặc không phải owner của product thì sẽ không thể thực hiện các thao tác

---

## Order

Module này tạo order dựa trên các item trong cart của customer, tính fee và validate stock.

Để pay order, customer thanh toán xong và nhấn vào **Tôi đã thanh toán**. FE sẽ gọi tới pay order để check trạng thái payment và rút 1 phần product đi

Khi order quá hạn không được paid, product manager có thể reject order

Nếu order được paid, product manager có thể đưa order vào trạng thái delivered

Nếu order chưa được delivered, customer có thể cancel order và hoàn trả lại số hàng, tăng quantity của product.

Khi order được paid, app sẽ mail cho người dùng token dùng để cancel order

Khi order vào trạng thái cuối: `delivered`|`cancelled`|`rejected`, product manager có thể xóa order

---

## Payment

Tạo giao dịch và check giao dịch

### VietQR
api: https://payos.vn/docs/api/#tag/payment-request/operation/

### PayPal
api: https://developer.paypal.com/docs/api/orders/v2/

---

## Currency

Đổi tiền tệ