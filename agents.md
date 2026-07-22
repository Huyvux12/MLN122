# Hướng dẫn và Quy định dành cho AI Agent (agents.md)

Tài liệu này ghi chép lại các quy tắc thiết kế, cơ chế kỹ thuật và kiến thức đặc thù của dự án **game-threejs** (Tiểu Trấn Cổ Đại Hy Lạp - La Mã) để định hướng cho các AI Agent kế nhiệm.

---

## 1. Hệ thống Va chạm & Vật lý (2D X-Z Physics)
*   **Va chạm 2D:** Trình kiểm tra va chạm của game (`#collide` trong [Player.js](file:///e:/Dowload/project/AI project/game-threejs/src/player/Player.js)) là va chạm 2D thuần túy trên mặt phẳng nằm ngang. Nó hoàn toàn bỏ qua tọa độ chiều cao $Y$.
*   **Hạn chế Collider:** Bất kỳ khối va chạm nào nằm trong mảng `colliders` (dù là `aabb` hay `circle`) đều sẽ chặn người chơi ở mọi cao độ.
    *   *Quy tắc:* Không được đặt collider bao trùm ở tâm các công trình có cổng vòm/gầm đi qua được (như tháp Eiffel trước đây hoặc các hành lang đi bộ của Stoa).
    *   *Giải pháp:* Chỉ đặt collider dạng tường mỏng (`aabb` mỏng) dọc các vách tường thực sự bị cấm đi qua.

---

## 2. Chiều cao Vật lý Động & Cơ chế Leo lầu
*   **Mặt đất động (`groundY`):** Để hỗ trợ các công trình nhiều tầng như Stoa of Attalos, logic hạ cánh trong [Player.js](file:///e:/Dowload/project/AI project/game-threejs/src/player/Player.js) đã được nâng cấp để tính toán `groundY` động thay vì cố định tại `0`.
    *   Nếu người chơi đang ở khu vực lầu 1 của Stoa ($y \ge 2.4$, $x$ từ $11.0$ đến $20.0$, và $|z| \le 50.0$), `groundY` sẽ được gán là `4.97`.
    *   Nếu đi ra ngoài phạm vi này, `groundY` trả về `0` và nhân vật sẽ tự động rơi tự do xuống đất.
*   **Tương tác leo cầu thang:** Vì game không có vật lý leo dốc/raycast, việc leo lầu được thực hiện qua tương tác teleport:
    *   Khi người chơi đứng gần cầu thang ($x$ từ $10.0$ đến $16.0$, $|z|$ từ $46.0$ đến $52.0$), một nút HTML *"Leo lên tầng 2 (E)"* / *"Đi xuống tầng 1 (E)"* sẽ xuất hiện.
    *   Người chơi nhấn phím **E** / **F** hoặc click nút để dịch chuyển tức thời giữa 2 cao độ, tự động căn vào giữa hành lang ($x = 13.5$).

---

## 3. Quy chuẩn Dựng hình Toon Cel-Shading & Tối ưu hóa
*   **GeoBucket:** Tất cả các hình khối tĩnh phải được đẩy vào `GeoBucket` để gộp vật liệu và merge hình học trước khi đưa vào scene. Điều này giữ draw calls cực kỳ thấp và đảm bảo hiệu năng.
*   **Bảng màu (`P`):** Toàn bộ màu sắc của các hình khối phải dùng mã màu pastel định nghĩa trong [palette.js](file:///e:/Dowload/project/AI project/game-threejs/src/graphics/palette.js).
*   **Tránh lỗi đè hình (Z-fighting):** Khi dựng tường có cửa ra vào, không được dùng một tấm tường phẳng đặc chạy đè qua vị trí cửa. Phải chia nhỏ tường thành các cột đứng cao đầy đủ nằm giữa các cửa, kết hợp dầm tường ngắn phía trên cửa (lintel) để chừa khoảng trống cho cửa hiển thị.
*   **Cửa gỗ 2 cánh:** Cửa phòng nên được dựng dưới dạng hai cánh mở hé vào trong bằng cách xoay quanh trục Y (góc xoay Y từ $0.4$ đến $0.8$ rad) thay vì xoay quanh trục X.

---

## 4. Quy hoạch Bản đồ Cổ đại (La Mã & Hy Lạp)
*   **Không dùng đạo cụ hiện đại:** Bản đồ đã được lịch sử hóa cổ đại. Không được phép thêm các đạo cụ hiện đại: máy bán nước, thùng rác nhựa, gương cầu lồi, xe hơi, hòm thư, biển báo hiện đại, cột đèn đường kim loại, cột điện và dây điện.
*   **Lòng đường lát đá (Cobblestones):** Đường đi được lát bằng hàng ngàn phiến đá nhỏ ngẫu nhiên ghép khít nhau (`P.stone` và `P.road`) trên nền đất tối (`P.metalDark`) sử dụng hàm sinh số ngẫu nhiên giả lập seeded LCG trong [streets.js](file:///e:/Dowload/project/AI project/game-threejs/src/world/streets.js). Không dùng mặt đường nhựa phẳng và vạch kẻ sơn trắng.
*   **Đá băng đường Pompeii:** Đặt 3 tảng đá nhô cao tại mỗi ngã tư giao lộ để tạo điểm nhấn cổ đại độc đáo.
*   **Rào chặn biên:** Dùng rào cây xanh tự nhiên (`props.hedge`) để chặn người chơi ở rìa thế giới thay cho các rào chắn nhựa công trường hiện đại.

---

## 5. Hệ thống Camera Xoay bằng Chuột (Mouse Orbit)
*   **Orbit Camera:** Camera trong [CameraRig.js](file:///e:/Dowload/project/AI project/game-threejs/src/player/CameraRig.js) sử dụng hệ tọa độ cầu (yaw + pitch + distance) quay quanh nhân vật thay vì chỉ bám phía sau.
*   **Kéo chuột xoay:** Giữ chuột trái (hoặc phải) và kéo để xoay camera:
    *   Kéo ngang → thay đổi `yaw` (góc ngang).
    *   Kéo dọc → thay đổi `pitch` (góc dọc), bị giới hạn trong khoảng $[0.05, \frac{\pi}{2} - 0.05]$ để không lật ngược camera.
    *   Độ nhạy mặc định: `MOUSE_SENS = 0.004` rad/px.
*   **Cuộn chuột zoom:** Cuộn chuột để thay đổi khoảng cách camera (`dist`), giới hạn trong $[3.0, 18.0]$ đơn vị. Zoom được nội suy mượt (exponential lerp).
*   **Chế độ tự động:** Nếu người chơi chưa từng kéo chuột (`_userControlled = false`), camera tự động xoay theo hướng di chuyển (hành vi cũ). Khi kéo chuột lần đầu, camera chuyển sang chế độ thủ công hoàn toàn.
*   **Bỏ qua UI overlay:** Các sự kiện `mousedown`, `wheel` và `contextmenu` bỏ qua nếu target là các phần tử UI (`#overlay`, `#music-btn`, `#hint`, `#stair-btn`) để không can thiệp vào tương tác UI.
*   **Điều khiển di chuyển tương đối camera:** Hướng di chuyển nhân vật (WASD) luôn tương đối theo `rig.yaw`, nên khi người chơi xoay camera, hướng đi cũng xoay theo — đảm bảo trải nghiệm điều khiển trực quan.
