# Trần Đại Nguyên — CV & Portfolio

Trang CV & Portfolio cá nhân của **Trần Đại Nguyên** (Sinh viên CNTT Khóa 2023–2027, ĐH Lạc Hồng · CTV Khoa CNTT `NV0001302` · Thực tập sinh Lab T&A), xây dựng bằng **React + Vite**, đi kèm hệ thống xuất **DOCX** và **PDF** khổ A4 độc lập.

- **Web Demo / Production**: Cấu hình sẵn trên Vercel (`vercel.json`)
- **GitHub**: [nguyentrancloudcuatoi](https://github.com/nguyentrancloudcuatoi)
- **LinkedIn**: [linkedin.com/in/tran-dai-nguyen](https://www.linkedin.com/in/tran-dai-nguyen/)

---

## Tính năng chính

- **Bố cục CV 2 cột chuyên nghiệp**:
  - **Cột trái (`ProfileRail`)**: Ảnh đại diện, thông tin cá nhân (Email/SĐT có nút sao chép nhanh, GitHub, LinkedIn, Facebook, MSSV, địa chỉ), học vấn (LHU · ASU, GPA `8.27/10`), kỹ năng & chứng chỉ, sở thích.
  - **Cột phải**: Mục tiêu nghề nghiệp, Kinh nghiệm & Hoạt động (timeline), Dự án tiêu biểu (Public & Private), Giải thưởng & Thành tích.
- **Thư viện 22 Minh chứng (`GallerySection` & `LightboxModal`)**: Phân loại theo Giải thưởng/Học tập, Quốc tế (ASU / MOS), Kỹ năng/Ngoại ngữ, Sự kiện/Cuộc thi; hỗ trợ thumbnail `360px` và phóng to `1200px` định dạng WebP.
- **Song ngữ (VI / EN) & Light / Dark Mode**: Chuyển đổi tức thì trên thanh điều hướng (`AppHeader`) và lưu theme vào `localStorage`.
- **Xuất bản DOCX & PDF riêng biệt (`public/cv/`)**:
  - Bản tiếng Việt: `Tran-Dai-Nguyen-CV-VI.docx`, `Tran-Dai-Nguyen-CV-VI.pdf`
  - Bản tiếng Anh: `Tran-Dai-Nguyen-CV-EN.docx`, `Tran-Dai-Nguyen-CV-EN.pdf`
  - Đồng bộ tự động từ nguồn dữ liệu duy nhất `src/data/cvData.js` vừa khít **1 trang A4**.
- **In A4 trực tiếp từ trình duyệt (`@media print`)**: Ẩn các thành phần điều hướng tương tác và tự động căn chỉnh bố cục A4.

---

## Công nghệ sử dụng

- **Frontend**: React `^19.1.0`, Vite `^6.3.5`, `lucide-react` `^0.511.0`
- **Tạo tài liệu DOCX & PDF**: Python (`python-docx`, `Pillow`, `playwright` + Microsoft Edge headless)
- **Triển khai**: Vercel (`vercel.json` cấu hình Cache-Control cho `/assets/*` và SPA rewrite)

---

## Cấu trúc thư mục

```text
cv/
├── public/
│   ├── assets/             # avatar.webp và 22 ảnh chứng nhận + thumbs/
│   ├── cv/                 # 4 file DOCX & PDF xuất sẵn (VI / EN)
│   └── manifest.webmanifest
├── scripts/
│   └── generate_cv_docs.py # Sinh file DOCX và PDF từ src/data/cvData.js
├── src/
│   ├── components/         # AppHeader, ProfileRail, OverviewSummary, Experience, Projects, Awards, Gallery, LightboxModal, BottomNav
│   ├── data/
│   │   └── cvData.js       # Nguồn dữ liệu tập trung (VI & EN)
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css          # Giao diện Web + @media print A4
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## Hướng dẫn chạy cục bộ & tạo tài liệu

### 1. Chạy giao diện Web

```bash
npm install
npm run dev
```

Build production:

```bash
npm run build
npm run preview
```

### 2. Tạo lại file DOCX & PDF sau khi chỉnh `src/data/cvData.js`

Yêu cầu đã cài Python cùng `python-docx`, `pillow`, `playwright` và Microsoft Edge:

```bash
npm run generate:docs
```

Lệnh trên sẽ đọc dữ liệu trực tiếp từ `src/data/cvData.js` và xuất ra 4 file trong `public/cv/`.
