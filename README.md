# HanziGo · Học tiếng Trung HSK 1–3

Bộ học có 654 mục từ, 657 đoạn phát âm và mẫu viết cho 616 chữ Hán. Bạn có thể lật thẻ, đọc và chọn nghĩa, nghe và chọn chữ, viết theo từng nét hoặc gõ Pinyin. Mục **Ôn tập** gom các từ đã lưu, những từ chưa nhớ và các từ đến hạn ôn.

## 1. Mở trong VS Code

1. Trên Windows, bấm chuột phải vào tệp ZIP và chọn **Extract All…** rồi **Extract**.
2. Mở VS Code, chọn **File → Open Folder…**. Mở thư mục có ngay `index.html`, `app.js`, `audio` và `files`.
3. Muốn thử trên máy, nhấp chuột phải vào `index.html` trong VS Code, chọn **Reveal in File Explorer** rồi mở tệp bằng Chrome hoặc Edge. Giữ nguyên các tệp bên cạnh.

Web chạy bằng HTML, CSS và JavaScript. Bạn có thể sửa trực tiếp, lưu tệp rồi tải lại trang. Không cần cài Node.js hay chạy lệnh build.

## 2. Đưa dự án lên GitHub từ VS Code

Cách này dành cho một kho mới. Bạn cần có [tài khoản GitHub](https://github.com/) và [Git cho Windows](https://git-scm.com/downloads/win). Nếu vừa cài Git, hãy mở lại VS Code.

1. Nhấn **Ctrl + Shift + G** để mở **Source Control**. Chọn **Initialize Repository** nếu thư mục chưa có Git.
2. Di chuột lên dòng **Changes** rồi nhấn dấu **+** để đưa tất cả các tệp của dự án vào **Staged Changes**. Kiểm tra đã có cả thư mục `audio` và `files`.
3. Điền `Thêm website HanziGo` ở ô **Message** và nhấn **Commit**.
4. Nhấn **Ctrl + Shift + P**, tìm **Publish to GitHub** rồi chọn lệnh đó. Đăng nhập GitHub khi VS Code yêu cầu.
5. Đặt tên kho là `hanzi-go` hoặc một tên còn trống. Với GitHub Free, chọn **Public** nếu bạn đồng ý công khai mã nguồn, danh sách từ và các tài nguyên của web. Không đưa mật khẩu, mã truy cập hoặc tài liệu cá nhân vào thư mục này.
6. Sau khi hoàn tất, mở kho trên GitHub. Ở thẻ **Code**, bạn phải thấy `index.html` ngay ở cấp đầu tiên, cạnh `audio/` và `files/`. Ghi lại tên nhánh đang dùng, thường là `main` hoặc `master`.

**Nếu Git báo “Author identity unknown”**, mở **Terminal → New Terminal** trong đúng thư mục dự án. Thay hai phần trong dấu ngoặc kép bằng tên và email dùng cho Git, sau đó chạy từng lệnh và thực hiện lại bước Commit. Hai lệnh này chỉ cài đặt cho kho hiện tại. Có thể dùng địa chỉ noreply của GitHub nếu muốn giữ kín email cá nhân.

```sh
git config user.name "Tên hiển thị trên Git"
git config user.email "Email dùng cho Git"
```

## 3. Lấy liên kết để mở trên điện thoại

Vào chính kho vừa tạo trên GitHub, chọn **Settings → Pages**. Trong **Build and deployment**, đặt các mục dưới đây.

| Mục | Giá trị |
| --- | --- |
| Source | Deploy from a branch |
| Branch | Chọn nhánh có index.html, thường là main hoặc master |
| Folder | /(root) |

Nhấn **Save**. Khi GitHub hoàn tất triển khai, quay lại **Settings → Pages** và nhấn **Visit site**. Có thể mất tới 10 phút để trang cập nhật. Nếu kho tên `hanzi-go`, địa chỉ mặc định có dạng `https://TEN_TAI_KHOAN.github.io/hanzi-go/`.

Sao chép đường dẫn từ **Visit site**, gửi cho mình qua Zalo hoặc email và mở bằng Chrome hoặc Safari trên điện thoại. Nếu muốn lưu thành biểu tượng, dùng mục thêm vào màn hình chính trong menu trình duyệt khi có sẵn.

## 4. Kiểm tra và sử dụng

- Mở **Kho từ vựng** và tìm 你. Thử nhấn loa để nghe phát âm, sau đó chọn từ và nhấn **Tập viết → Xem mẫu**.
- Nhấn biểu tượng tài khoản ở góc phải để nhập tên hiển thị và chọn mục tiêu mỗi ngày. Tên, tiến độ và từ đã lưu được giữ riêng trên từng trình duyệt. Mở đường dẫn mới sẽ không tự mang theo tiến độ từ bản HTML ngoại tuyến.
- Nếu điện thoại chưa phát âm tự động, nhấn biểu tượng loa. Chọn **Cài đặt học tập → Giọng đọc → Tách âm tiết** để dùng các đoạn MP3 đi kèm.
- Nếu gặp lỗi **404**, kiểm tra nhánh và thư mục đã chọn, tên tệp `index.html` viết thường và trạng thái triển khai ở thẻ **Actions**. Đảm bảo bạn đã đẩy các tệp đã giải nén thay vì chỉ đẩy tệp ZIP.
- Muốn cập nhật web, sửa và lưu tệp, chọn **Stage All Changes → Commit**, sau đó vào **Source Control → … → Push**. GitHub Pages cập nhật theo nhánh đã chọn.

## 5. Chỉnh sửa mã nguồn

| Tệp hoặc thư mục | Nội dung |
| --- | --- |
| `index.html` | Trang vào và thứ tự nạp các tệp |
| `app.js` | Giao diện, logic học, âm thanh, chấm đáp án, lịch ôn và lưu tiến độ |
| `style.css` | Màu sắc và bố cục máy tính, điện thoại |
| `words.js` | Mảng `deck` chứa chữ Hán, Pinyin, nghĩa Việt, cấp HSK. Mảng `syllables` dùng để chấm Pinyin dạng số |
| `audio/` | Tệp 0–653 ứng với vị trí trong `deck`. Tệp 654–656 chứa ba cách đọc bổ sung |
| `strokes.js` và `hanzi-writer.min.js` | Dữ liệu nét chữ và thư viện hướng dẫn viết |
| `brand.svg`, `*.webp`, `icons.js` | Logo, hình minh họa và biểu tượng |
| `fonts.css` và `files/` | Phông chữ dùng trên trang |
| `.nojekyll` | Tệp trống để GitHub Pages phục vụ các tệp tĩnh trực tiếp |
| `licenses.txt` | Thông tin nguồn và giấy phép của các thành phần bên thứ ba |

Giữ nguyên thứ tự các dòng từ vựng nếu chỉ sửa nghĩa. Mã tiến độ và âm thanh được ghép theo vị trí của mỗi từ. Khi thêm tài nguyên, dùng đường dẫn tương đối như `./audio/0.mp3` để trang chạy đúng dưới tên kho.

## Tài liệu tham khảo

- [Hướng dẫn Git trong VS Code](https://code.visualstudio.com/docs/sourcecontrol/quickstart)
- [Đưa kho lên GitHub từ VS Code](https://code.visualstudio.com/docs/sourcecontrol/repos-remotes)
- [Cấu hình GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Tạo và mở trang GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
