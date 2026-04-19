# LAB 1 — CHẠY ỨNG DỤNG LOCAL BẰNG DOCKER

## 1. Mục tiêu

Sau bài lab này, sinh viên phải:

* chạy được hệ thống bằng Docker Compose
* hiểu hệ thống gồm frontend, backend, database
* kiểm tra được ứng dụng đã chạy đúng hay chưa

---

## 2. Thành phần hệ thống

Hệ thống gồm 3 thành phần:

* **Frontend**: giao diện web, chạy cổng `4200`
* **Backend**: API server, chạy cổng `4100`
* **PostgreSQL**: database, map ra máy host ở cổng `55432`

---

## 3. Yêu cầu trước khi làm

Máy cần có:

* Docker
* Docker Compose
* Git

Kiểm tra bằng lệnh:

```bash
docker --version
docker compose version
git --version
```

Nếu các lệnh trên chạy được thì mới làm tiếp.

---

## 4. Bước 1 — Mở project

Di chuyển vào thư mục project:

```bash
cd mini-taskops-local-lab
```

Kiểm tra xem trong thư mục có các phần sau:

* `frontend`
* `backend`
* `docker-compose.yml`

---

## 5. Bước 2 — Xem nhanh file cấu hình môi trường

### Backend

Mở file:

```bash
backend/.env.backend
```

Cần chú ý các giá trị:

```env
PORT=4100
HOST=0.0.0.0
DATABASE_URL=postgresql://taskops:taskops123@postgres:5432/taskops
CORS_ORIGIN=http://localhost:4200,http://localhost:8088
UPLOAD_DIR=/app/uploads
```

### Frontend

Mở file:

```bash
frontend/.env.frontend
```

Giá trị quan trọng:

```env
VITE_API_BASE_URL=http://localhost:4100
```

### Việc cần hiểu

* frontend gọi backend qua `http://localhost:4100`
* backend không gọi DB bằng `localhost`, mà gọi bằng tên service `postgres`

---

## 6. Bước 3 — Chạy hệ thống

Chạy lệnh:

```bash
docker compose up --build
```

### Việc đang xảy ra

Lệnh này sẽ:

* kéo image cần thiết
* build frontend
* build backend
* khởi động PostgreSQL
* khởi động backend
* khởi động frontend

### Kết quả mong đợi

Trong terminal, bạn phải thấy các container được tạo và chạy.

---

## 7. Bước 4 — Kiểm tra frontend

Mở trình duyệt và truy cập:

```text
http://localhost:4200
```

### Kết quả mong đợi

Bạn phải thấy giao diện ứng dụng Mini TaskOps.

Nếu không mở được, ghi lại:

* trình duyệt báo gì
* terminal của Docker báo gì

---

## 8. Bước 5 — Kiểm tra backend health

Mở trình duyệt hoặc dùng curl:

```bash
curl http://localhost:4100/health
```

### Kết quả mong đợi

```json
{
  "app": "up",
  "db": "up",
  "storage": "up"
}
```

### Ý nghĩa

* `app = up`: backend đang chạy
* `db = up`: backend kết nối được database
* `storage = up`: backend ghi được vào thư mục upload

---

## 9. Bước 6 — Tạo task đầu tiên

Trên giao diện frontend:

* nhập tiêu đề task
* nhập mô tả
* bấm **Create**

### Kết quả mong đợi

Task mới xuất hiện trong danh sách.

### Việc cần hiểu

Khi bấm Create:

* frontend gửi request đến backend
* backend ghi dữ liệu vào PostgreSQL
* backend trả dữ liệu về frontend

---

## 10. Bước 7 — Đổi trạng thái task

Nhấn nút **Toggle Status**

### Kết quả mong đợi

Trạng thái task đổi từ:

* `open` → `done`
  hoặc
* `done` → `open`

---

## 11. Bước 8 — Upload file đính kèm

Chọn một file nhỏ từ máy tính.

### Kết quả mong đợi

* upload thành công
* task hiển thị tên file đính kèm
* có thể bấm vào link file

---

## 12. Bước 9 — Kiểm tra database container

Xem các container đang chạy:

```bash
docker ps
```

### Kết quả mong đợi

Phải thấy 3 container:

* postgres
* backend
* frontend

---

## 13. Bước 10 — Xem log backend

Mở terminal khác và chạy:

```bash
docker logs taskops-backend
```

hoặc nếu tên container khác:

```bash
docker compose logs backend
```

### Mục tiêu

Biết cách xem log khi hệ thống có lỗi.

---

## 14. Câu hỏi sau lab

Trả lời ngắn gọn:

1. Frontend chạy ở cổng nào?
2. Backend chạy ở cổng nào?
3. Database được map ra cổng nào trên máy host?
4. Frontend gọi backend bằng biến môi trường nào?
5. Backend gọi database bằng hostname nào?

### Đáp án

1. `4200`
2. `4100`
3. `55432`
4. `VITE_API_BASE_URL`
5. `postgres`

---

# LAB 2 — ĐƯA CODE LÊN GIT VÀ GITHUB

## 1. Mục tiêu

Sau bài lab này, sinh viên phải:

* đưa project lên Git
* push lên GitHub
* hiểu vai trò của CI

---

## 2. Bước 1 — Khởi tạo Git

Trong thư mục project, chạy:

```bash
git init
git add .
git commit -m "Initial local lab"
```

---

## 3. Bước 2 — Tạo repository trên GitHub

Tạo repo mới trên GitHub, sau đó nối local với remote:

```bash
git branch -M main
git remote add origin <URL_REPO>
git push -u origin main
```

---

## 4. Bước 3 — Xem GitHub Actions

Mở tab **Actions** trên GitHub.

### Mục tiêu

Quan sát workflow CI chạy.

### Việc cần hiểu

CI ở đây đang:

* checkout code
* cài package
* build frontend
* khởi động backend
* kiểm tra endpoint health

---

## 5. Câu hỏi sau lab

1. CI có tự chứng minh frontend gọi đúng backend không?
2. CI có đảm bảo deploy production thành công không?

### Đáp án

1. Không chắc
2. Không

---

# LAB 3 — CHẠY BẰNG TERRAFORM LOCAL

## 1. Mục tiêu

Sau bài lab này, sinh viên phải:

* chạy được Terraform local
* hiểu `init`, `plan`, `apply`, `destroy`

---

## 2. Bước 1 — Di chuyển vào thư mục Terraform

```bash
cd infra/terraform-local
```

---

## 3. Bước 2 — Khởi tạo Terraform

```bash
terraform init
```

### Mục tiêu

Tải provider Docker.

---

## 4. Bước 3 — Xem kế hoạch thay đổi

```bash
terraform plan
```

### Mục tiêu

Nhìn trước những gì Terraform sắp tạo.

### Việc cần hiểu

`plan` không thay đổi hệ thống thật.
Nó chỉ cho bạn biết:

* sẽ tạo gì
* sẽ sửa gì
* sẽ xóa gì

---

## 5. Bước 4 — Áp dụng thay đổi

```bash
terraform apply
```

Gõ `yes` nếu được hỏi.

---

## 6. Bước 5 — Kiểm tra kết quả

Mở:

* `http://localhost:4200`
* `http://localhost:4100/health`

---

## 7. Bước 6 — Xóa tài nguyên

```bash
terraform destroy
```

---

## 8. Câu hỏi sau lab

1. `terraform plan` dùng để làm gì?
2. Vì sao không nên bỏ qua bước `plan`?
3. Terraform khác Docker Compose ở điểm nào?

### Đáp án

1. Xem trước thay đổi
2. Vì dễ áp dụng thay đổi nguy hiểm mà không biết
3. Terraform có tư duy desired state và state management

---

# LAB 4 — TẠO LỖI CÓ CHỦ ĐÍCH: FRONTEND GỌI SAI API

## 1. Mục tiêu

Sau bài lab này, sinh viên phải:

* thấy được frontend vẫn mở nhưng hệ thống vẫn lỗi
* biết debug lỗi integration FE → BE

---

## 2. Bước 1 — Sửa cấu hình frontend

Mở file:

```bash
frontend/.env.frontend
```

Đổi thành:

```env
VITE_API_BASE_URL=http://localhost:9999
```

---

## 3. Bước 2 — Chạy lại hệ thống

```bash
docker compose up --build
```

---

## 4. Bước 3 — Kiểm tra hiện tượng

Mở:

```text
http://localhost:4200
```

### Kết quả mong đợi

* giao diện vẫn mở
* danh sách task không lấy được
* tạo task thất bại

---

## 5. Bước 4 — Mở Developer Tools

Kiểm tra tab **Network** trong trình duyệt.

### Mục tiêu

Xem request đang gọi tới đâu.

---

## 6. Câu hỏi sau lab

1. Frontend có chạy không?
2. Backend có chắc là lỗi không?
3. Root cause nằm ở đâu?

### Đáp án

1. Có
2. Chưa chắc
3. Sai API base URL ở frontend

---

# LAB 5 — TẠO LỖI CORS

## 1. Mục tiêu

Sau bài lab này, sinh viên phải:

* phân biệt lỗi browser policy với lỗi backend
* hiểu CORS là gì ở mức thực hành

---

## 2. Bước 1 — Sửa cấu hình backend

Mở:

```bash
backend/.env.backend
```

Đổi:

```env
CORS_ORIGIN=http://localhost:9999
```

---

## 3. Bước 2 — Chạy lại

```bash
docker compose up --build
```

---

## 4. Bước 3 — Kiểm tra

Mở frontend và thao tác tạo task.

### Kết quả mong đợi

* browser báo lỗi CORS
* backend có thể vẫn chạy
* `/health` vẫn có thể trả OK

---

## 5. Câu hỏi sau lab

1. Vì sao browser fail nhưng backend vẫn có thể up?
2. Vì sao Postman hoặc curl có thể vẫn gọi được?

### Đáp án

1. Vì CORS là chính sách của browser
2. Vì browser mới enforce CORS

---

# LAB 6 — TẠO LỖI DATABASE HOST

## 1. Mục tiêu

Sau bài lab này, sinh viên phải:

* hiểu `localhost` trong container khác `localhost` trên máy host
* biết debug lỗi backend không kết nối được DB

---

## 2. Bước 1 — Sửa file backend env

Đổi:

```env
DATABASE_URL=postgresql://taskops:taskops123@localhost:5432/taskops
```

---

## 3. Bước 2 — Chạy lại

```bash
docker compose up --build
```

---

## 4. Bước 3 — Kiểm tra health

```bash
curl http://localhost:4100/health
```

### Kết quả mong đợi

* backend có thể fail khởi động
  hoặc
* `/health` báo `db: down`

---

## 5. Bước 4 — Xem log backend

```bash
docker compose logs backend
```

---

## 6. Câu hỏi sau lab

1. Trong container, `localhost` là ai?
2. Backend phải gọi DB bằng gì trong Docker Compose?

### Đáp án

1. Là chính container backend
2. Là tên service `postgres`

---

# LAB 7 — TẠO LỖI BIND HOST

## 1. Mục tiêu

Sau bài lab này, sinh viên phải:

* hiểu app process vẫn có thể chạy nhưng không truy cập được
* biết phân biệt process layer và network layer

---

## 2. Bước 1 — Sửa backend env

Đổi:

```env
HOST=127.0.0.1
```

---

## 3. Bước 2 — Chạy lại

```bash
docker compose up --build
```

---

## 4. Bước 3 — Kiểm tra

Mở:

* `http://localhost:4100/health`

### Kết quả mong đợi

* không truy cập được
* nhưng container có thể vẫn running

---

## 5. Câu hỏi sau lab

1. Vì sao container running nhưng không gọi được từ ngoài?
2. Lỗi nằm ở app logic hay bind address?

### Đáp án

1. Vì app bind sai interface
2. Bind address / network exposure

---

# LAB 8 — TẠO LỖI STORAGE

## 1. Mục tiêu

Sau bài lab này, sinh viên phải:

* hiểu hệ thống có thể hỏng một phần
* biết phân biệt lỗi DB với lỗi storage

---

## 2. Bước 1 — Sửa env backend

Đổi:

```env
UPLOAD_DIR=/invalid/uploads
```

---

## 3. Bước 2 — Chạy lại

```bash
docker compose up --build
```

---

## 4. Bước 3 — Kiểm tra

* tạo task
* upload file

### Kết quả mong đợi

* tạo task có thể vẫn được
* upload fail
* `/health` có thể báo `storage: down`

---

## 5. Câu hỏi sau lab

1. Hệ thống có down hoàn toàn không?
2. Tính năng nào bị ảnh hưởng?
3. Đây là lỗi storage hay database?

### Đáp án

1. Không
2. Upload file
3. Storage

---

# LAB 9 — TERRAFORM DRIFT

## 1. Mục tiêu

Sau bài lab này, sinh viên phải:

* hiểu drift là gì
* hiểu vì sao sửa tay ngoài Terraform là nguy hiểm

---

## 2. Bước 1 — Apply Terraform

```bash
cd infra/terraform-local
terraform init
terraform apply
```

---

## 3. Bước 2 — Sửa tay bằng Docker CLI

Giảng viên hướng dẫn sửa một container thủ công.

---

## 4. Bước 3 — Chạy lại plan

```bash
terraform plan
```

### Kết quả mong đợi

Terraform phát hiện khác biệt giữa code và thực tế.

---

## 5. Câu hỏi sau lab

1. Drift là gì?
2. Vì sao drift làm IaC mất giá trị?

### Đáp án

1. Hạ tầng thật khác với code
2. Vì code không còn là source of truth

---

# Phần cuối cho sinh viên: Checklist tự đánh giá

Sinh viên tự kiểm tra xem mình đã làm được chưa:

* [ ] Chạy được hệ thống bằng Docker Compose
* [ ] Mở được frontend
* [ ] Gọi được `/health`
* [ ] Tạo được task
* [ ] Upload được file
* [ ] Push được code lên GitHub
* [ ] Quan sát được GitHub Actions
* [ ] Chạy được Terraform local
* [ ] Tạo được ít nhất 3 lỗi có chủ đích
* [ ] Giải thích được root cause của từng lỗi

---

# Gợi ý rất quan trọng cho cách phát tài liệu

Bạn nên tách thành 2 bản:

* **Bản sinh viên**: chỉ có step-by-step + câu hỏi
* **Bản giảng viên**: có thêm đáp án + root cause + insight

Nếu bạn muốn, tôi sẽ viết tiếp ngay bản **“Lab cho sinh viên”** theo format sạch đẹp để copy vào tài liệu phát lớp, không kèm đáp án giảng viên.
