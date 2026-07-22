# Chạy lớp học realtime

1. Trên máy thuyết trình, chạy `npm run build` rồi `npm run start`.
2. Kết nối tất cả thiết bị vào cùng Wi-Fi.
3. Trên máy chủ, chạy `ipconfig` và lấy địa chỉ IPv4 của Wi-Fi.
4. Cho cả lớp mở `http://<IPv4>:3000`, nhập tên và cùng một mã phòng.

Server mặc định tối đa 48 người trong một phòng. Nếu Windows Firewall hỏi quyền, cho phép Node.js trên mạng Private.
