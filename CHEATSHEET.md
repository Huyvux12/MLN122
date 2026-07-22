# Cheatsheet — Tiểu Trấn Triết học

Mở PowerShell tại thư mục dự án trước khi chạy các lệnh dưới đây.

## Phát triển một mình

```powershell
npm run dev
```

Mở địa chỉ Vite in trong terminal (thường là `http://localhost:5173`). Chế độ này không chạy multiplayer.

## Build và chạy multiplayer trong cùng Wi-Fi

```powershell
npm run build
npm run start
```

Giữ cửa sổ server mở. Lấy IPv4 Wi-Fi của máy chủ:

```powershell
ipconfig
```

Cả lớp cùng Wi-Fi mở:

```text
http://<IPv4-máy-chủ>:3000
```

Ví dụ: `http://192.168.110.101:3000`

## Public tạm thời qua Internet

1. Chạy server game:

```powershell
npm run start
```

2. Trong PowerShell khác, chạy Cloudflare Tunnel từ thư mục có `cloudflared.exe`:

```powershell
.\cloudflared-windows-386.exe tunnel --url http://localhost:3000
```

3. Chia sẻ URL `https://*.trycloudflare.com` được in trong terminal. URL chỉ hoạt động khi cả cửa sổ server và Cloudflare Tunnel còn mở.

## Khi không truy cập được

```powershell
# Kiểm tra server có đang lắng nghe cổng 3000 không
Get-NetTCPConnection -LocalPort 3000
```

Nếu Windows Firewall hỏi quyền, cho phép Node.js trên mạng Private.
