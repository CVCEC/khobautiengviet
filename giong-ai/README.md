# Giọng đọc VieNeu – Kho báu lời ông bà

Từ 13-12-2026 (CVCEC duyệt), 60 câu trong `can-doc.tsv` (tệp `audio/<mã>.mp3`) đọc bằng **VieNeu-TTS v3 Turbo** (gói `vieneu` 3.8.7, Apache-2.0), thay giọng AI Kore (Google Gemini) cũ. Giọng tạm, dùng tới khi có giọng người thu.

- **Phân giọng:** cả 60 câu là thành ngữ, tục ngữ, ca dao (bài đọc) → giọng nữ **Ngọc Huyền**. Lời Trâu Con (nếu thêm sau) → giọng nam **Hải Đăng**: ghi `hai-dang` cho tệp đó trong `giong.tsv`.
- **Robot:** `.github/workflows/giong-ai.yml` → `tools/giong_vieneu.py`, chạy trên GitHub Actions (CPU, không cần khoá API). Chạy khi sửa `chay.txt`, `can-doc.tsv`, `giong.tsv` hoặc `bo.txt`, hoặc bấm tay ở Actions → "Giọng đọc VieNeu" → Run workflow. Sau mỗi lần lưu, `tools/gan_giong.py` ghi dòng `AUDIO` trong `data.js`.
- **Sổ tệp đã tạo:** `vieneu.tsv` (giọng, mã chữ, độ dài, độ to). Câu sửa chữ hoặc đổi giọng thì robot tạo lại. Tệp có sẵn mà sổ chưa ghi (bản thu người thật đặt vào sau) thì giữ nguyên.
- **Nghe kỹ:** `vieneu-kiem-tra.tsv` liệt kê tệp quá ngắn/dài so với số tiếng hoặc nhỏ tiếng.
- **Đọc lại một câu:** xoá dòng của tệp đó trong `vieneu.tsv` (hoặc xoá tệp), rồi chạy robot.
- **Không tạo một câu (để người thu tay):** ghi đường dẫn tệp vào `bo.txt`, mỗi dòng một tệp.
- **Tiến độ:** `trang-thai.md`; nhật ký: `nhat-ky.txt`.
