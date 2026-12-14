# Nhà Mình UI

Frontend cho hệ thống đặt đồ uống Nhà Mình Coffee & Tea. Ứng dụng cho phép khách hàng xem thực đơn, tùy chỉnh món, quản lý giỏ hàng, đặt món và theo dõi đơn hàng. Người dùng có quyền phù hợp có thể truy cập khu vực quản trị.

## Công nghệ

- React 18
- Vite 6
- React Router 6
- Tailwind CSS 4
- Axios
- Lucide React

## Yêu cầu

- Node.js 18 trở lên
- npm 9 trở lên
- Backend API đang chạy và có thể truy cập từ frontend

## Cài đặt

```bash
npm install
```

Tạo hoặc cập nhật file `.env` ở thư mục gốc:

```env
VITE_API_BASE_URL=http://localhost:5077/api
```

Nếu backend dùng địa chỉ khác, thay đổi giá trị `VITE_API_BASE_URL` tương ứng.

## Chạy môi trường phát triển

```bash
npm run dev
```

Frontend chạy tại:

```text
http://localhost:5173
```

## Build và preview

Tạo bản production:

```bash
npm run build
```

Chạy thử bản build:

```bash
npm run preview
```

## Các route chính

### Khu vực khách hàng

| Route | Mô tả |
| --- | --- |
| `/` | Trang chủ và thực đơn |
| `/drinks/:id` | Chi tiết món, size, đá, đường và topping |
| `/tables` | Danh sách bàn tại quán |
| `/login` | Đăng nhập |
| `/register` | Đăng ký tài khoản |
| `/cart` | Giỏ hàng và xác nhận đặt món |
| `/orders` | Lịch sử đơn hàng và bộ lọc trạng thái |
| `/profile` | Thông tin tài khoản |

### Khu vực quản trị

Các route admin yêu cầu tài khoản có quyền phù hợp:

| Route | Mô tả |
| --- | --- |
| `/admin/dashboard` | Thống kê doanh thu, chi phí và sản phẩm |
| `/admin/orders` | Quản lý trạng thái đơn hàng |
| `/admin/products` | Quản lý món nước |
| `/admin/tables` | Quản lý bàn và mã QR |
| `/admin/expenses` | Quản lý nhập hàng và chi phí |

## Cấu trúc thư mục

```text
src/
├── api/                 # Axios client và các API module
├── components/
│   ├── admin/           # Layout và component quản trị
│   ├── layout/          # Navbar, Footer, route protection
│   └── ui/              # Logo, loading, empty/error states
├── context/             # AuthContext và CartContext
├── pages/               # Các trang theo route
├── utils/               # Format tiền, ngày và metadata trạng thái
├── App.jsx              # Router và app shell
├── index.css            # Design tokens và global styles
└── main.jsx             # React entry point
```

## API client

API client nằm tại `src/api/axiosClient.js`. Base URL được đọc từ biến môi trường `VITE_API_BASE_URL`; nếu không khai báo, ứng dụng mặc định dùng:

```text
http://localhost:5077/api
```

Các module API hiện có gồm authentication, drinks, categories, toppings, tables, cart, orders và admin.

## Ghi chú phát triển

- Sau khi thay đổi biến `VITE_*`, cần khởi động lại Vite dev server.
- Không commit thông tin nhạy cảm vào `.env`.
- Dùng `npm run build` để kiểm tra lỗi compile trước khi đưa thay đổi lên môi trường khác.
