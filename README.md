# DexaWork — WFH Attendance

Portal absensi WFH berbasis React/Vite dan tiga microservice NestJS. HR mengelola karyawan dan memantau absensi; employee mengirim absensi beserta foto yang disimpan di MinIO.

## Struktur dan tanggung jawab

| Folder | Tanggung jawab | Database |
| --- | --- | --- |
| `services/auth-service` | Login, JWT, refresh token, logout, password | `auth_db`: Account, Session |
| `services/employee-service` | Profil, role, pencarian, CRUD/soft delete karyawan | `employee_db`: Employee, Role |
| `services/attendance-service` | Absensi dan akses foto sesuai hak akses | `attendance_db`: WfhAttendance, AttendancePhoto |
| `frontend` | Portal HR/employee dan pemulihan sesi otomatis | — |

Auth tidak lagi memiliki controller login di employee-service. Folder `auth` pada resource service hanya berisi validasi JWT dan guard role. Password hanya di-hash/disimpan auth-service. Employee meneruskan password pembuatan/perubahan akun melalui HTTP internal, tanpa menyimpannya.

Auth mengambil profil terbaru dari employee-service melalui endpoint internal. Masing-masing service mempunyai Prisma schema, migration, konfigurasi, Dockerfile, dan Compose sendiri. Tidak ada query lintas database dalam runtime aplikasi.

## Jalankan semuanya dengan Docker

Prasyarat: Docker Engine/Desktop aktif dan Docker Compose **2.20+** (menggunakan `include`). Perintah berikut dijalankan dari root project.

1. Untuk instalasi baru, salin `.env.example` ke `.env`. Jika `.env` sudah ada, gabungkan variabel baru dari contoh tanpa menimpa konfigurasi yang ingin dipertahankan.
2. Isi `JWT_SECRET` dan `INTERNAL_API_KEY`, masing-masing minimal 32 karakter. Nilainya harus sama antarservice. Isi `SEED_ADMIN_PASSWORD` untuk akun HR awal.
3. Jalankan:

```sh
docker compose --env-file .env up -d --build
docker compose --env-file .env ps
docker compose --env-file .env exec employee-service npm run db:seed
```

Jalankan seed setelah auth-service dan employee-service sehat. Migration otomatis dijalankan sebelum setiap backend mulai. Seed membuat role `HR`/`EMPLOYEE`, profil `hr@dexagroup.com`, dan kredensial di auth-service. Seed dapat diulang dan tidak mengganti password akun auth yang sudah ada.

Login menggunakan `hr@dexagroup.com` dan nilai `SEED_ADMIN_PASSWORD`. Contoh konfigurasi development memakai `Admin123!`.

```sh
# Log service
docker compose --env-file .env logs -f auth-service employee-service attendance-service

# Hentikan stack; data tetap berada di named volumes
docker compose --env-file .env down
```

Compose baru menggunakan database/container/volume tersendiri. Container lama seperti `wfh_mysql` dan `wfh_minio` tidak otomatis dipakai atau dimigrasikan. Jika masih berjalan, hentikan sendiri atau ubah port host pada `.env` agar tidak bentrok. Jangan gunakan `down -v` jika data masih diperlukan.

## Jalankan masing-masing service

Dari root project, gunakan `.env` yang sama dan project name bawaan `dexa-wfh`. File-file berikut dapat dijalankan bertahap dan berbagi network Compose yang sama:

```sh
docker compose --env-file .env -f services/auth-service/docker-compose.yml up -d --build
docker compose --env-file .env -f services/employee-service/docker-compose.yml up -d --build
docker compose --env-file .env -f services/attendance-service/docker-compose.yml up -d --build
docker compose --env-file .env -f frontend/docker-compose.yml up -d --build
```

- Auth Compose menyalakan auth-service dan auth-db. Login/refresh memerlukan employee-service.
- Employee Compose menyalakan employee-service dan employee-db. Membuat akun/mengubah password memerlukan auth-service; seed juga memerlukannya.
- Attendance Compose menyalakan attendance-service, attendance-db, MinIO, serta helper permission/readiness MinIO.
- Frontend Compose menyalakan Nginx yang menyajikan hasil build React, termasuk fallback route SPA.

Peringatan orphan ketika menjalankan file terpisah dapat muncul karena project yang sama mempunyai service lain. Jangan menambahkan `--remove-orphans` pada perintah per-service. Untuk menghentikan satu service gunakan `stop <nama-service>`; untuk seluruh project gunakan Compose root.

## Development tanpa container aplikasi

Gunakan Node.js **22.14+** dan npm. Database serta MinIO tetap dapat dijalankan dengan Compose:

```sh
docker compose --env-file .env up -d auth-db employee-db attendance-db minio-ready
```

Salin `.env.example` pada masing-masing folder backend menjadi `.env`, lalu sesuaikan `DATABASE_URL`, secret, dan URL internal. Port database default: employee `3306`, auth `3307`, attendance `3308`. Jika database lama masih digunakan, baca bagian migrasi sebelum menjalankan migration employee.

Di **masing-masing** folder `services/auth-service`, `services/employee-service`, dan `services/attendance-service`:

```sh
npm ci
npm run db:generate
npm run db:migrate
npm run start:dev
```

Gunakan terminal terpisah untuk tiap service. Setelah auth dan employee berjalan, jalankan dari folder employee-service:

```sh
npm run db:seed
```

Untuk frontend:

```sh
cd frontend
# Salin .env.example ke .env terlebih dahulu
npm ci
npm run dev
```

Build dan lint dapat dijalankan dari setiap folder aplikasi:

```sh
npm run lint
npm run build
```


## URL dan endpoint

| URL default | Kegunaan |
| --- | --- |
| http://localhost:5173 | Frontend |
| http://localhost:5173/login | Login |
| http://localhost:5173/admin/dashboard | Dashboard HR |
| http://localhost:5173/admin/employees | Pengelolaan karyawan |
| http://localhost:5173/admin/attendances | Monitoring absensi HR |
| http://localhost:5173/attendance | Absensi employee |
| http://localhost:3003/api | Swagger auth-service |
| http://localhost:3001/api | Swagger employee-service |
| http://localhost:3002/api | Swagger attendance-service |
| http://localhost:9001 | Console MinIO |
| http://localhost:9000 | API object storage MinIO |

Spesifikasi OpenAPI tersedia pada `/api-json` di setiap backend. MinIO development memakai `minioadmin` / `minioadmin123`, mengikuti `.env`.

| Service | Method / path | Kegunaan |
| --- | --- | --- |
| Auth | `POST /auth/login` | Body `{ email, password }`, access token dan cookie refresh |
| Auth | `POST /auth/refresh` | Rotasi refresh token dari cookie; body kosong |
| Auth | `POST /auth/logout` | Cabut sesi dari cookie dan hapus cookie |
| Auth | `GET /auth/me` | Profil terbaru pengguna; Bearer token |
| Employee | `GET /employees` | Daftar dengan `page`, `limit`, `search`, `isActive`; HR |
| Employee | `POST /employees` | Buat profil dan kredensial; HR |
| Employee | `GET /employees/:id` | Detail; HR |
| Employee | `PATCH /employees/:id` | Ubah profil/password; HR |
| Employee | `DELETE /employees/:id` | Nonaktifkan karyawan; HR |
| Attendance | `POST /attendances` | Multipart `photo`, `attendanceType`, `notes`, `attendanceDate` |
| Attendance | `GET /attendances/me` | Absensi pengguna sendiri |
| Attendance | `GET /attendances` | Semua absensi; HR |
| Attendance | `GET /attendances/photos/:photoId` | Gambar biner; pemilik atau HR |

Endpoint internal `GET /internal/employees?id=...` atau `?email=...` dan `PUT /internal/accounts/:id` memakai header `x-internal-key`. Frontend tidak mengakses endpoint ini. Jangan membuka endpoint internal ke publik saat deployment; batasi melalui reverse proxy/network.

## Kontrak response dan refresh token

DTO response terdokumentasi di Swagger: `AuthResponseDto`, `UserResponseDto`, `LogoutResponseDto`, `EmployeeResponseDto`, `EmployeePageResponseDto`, `AttendanceResponseDto`, dan `AttendancePageResponseDto`. Response employee tidak mengandung password; response foto tidak mengandung internal object key.

Login/refresh mengembalikan:

```json
{
  "access_token": "JWT",
  "expires_in": 900,
  "user": { "id": "uuid", "employeeCode": "EMP-001", "email": "hr@dexagroup.com", "fullName": "HR Admin", "role": "HR", "department": "Human Resources", "position": "HR Manager" }
}
```

Daftar employee/attendance menggunakan `{ "data": [], "meta": { "total": 0, "page": 1, "limit": 10, "totalPages": 1 } }`. Detail/create/update mengembalikan objek DTO langsung. Error mengikuti format standar NestJS (`statusCode`, `message`, dan bila tersedia `error`). Endpoint foto mengembalikan gambar, bukan JSON.

- Access token berlaku **15 menit**, disimpan hanya di memori frontend, dan dikirim sebagai Bearer token.
- Refresh token acak disimpan pada cookie **HttpOnly, SameSite=Strict**, path `/auth`. Database menyimpan hash SHA-256, bukan token mentah.
- Sesi berlaku maksimum **7 hari sejak login**. Refresh merotasi token secara atomik tanpa memperpanjang batas tujuh hari. Token lama tidak dapat dipakai kembali.
- Saat reload, frontend memulihkan sesi melalui `/auth/refresh`. Saat request memperoleh 401, frontend berbagi satu proses refresh untuk request bersamaan dalam tab yang sama, lalu mencoba ulang request sekali. Foto juga mengikuti alur ini.
- Logout mencabut sesi tersebut. Mengubah password mencabut semua refresh session akun. Login/refresh selalu memeriksa status aktif melalui employee-service.
- JWT yang sudah terbit tetap dapat diterima attendance-service sampai masa berlakunya habis (maksimum 15 menit). Employee-service memeriksa status dan role terkini di database pada setiap request.
- `CORS_ORIGINS` berisi origin frontend yang diizinkan, dipisahkan koma tanpa spasi. Request browser auth juga memvalidasi origin. Gunakan hostname yang konsisten (`localhost` atau `127.0.0.1`) agar cookie tidak terpisah.
- Untuk HTTPS production, set `COOKIE_SECURE=true`. Konfigurasi cookie ini mengharuskan frontend dan API berada pada **site yang sama**, misalnya subdomain pada domain yang sama. URL frontend Vite adalah konfigurasi **build-time**; rebuild frontend setelah mengubah `VITE_*`.

Pembuatan/perubahan password menggunakan panggilan sinkron employee → auth dengan timeout. Jika auth gagal, transaksi profil employee dibatalkan. Ini bukan transaksi terdistribusi: putus jaringan tepat setelah auth berhasil atau kegagalan commit employee dapat memerlukan rekonsiliasi akun. ID employee menjadi kunci akun auth; retry pembuatan kredensial seed tidak mereset password yang sudah ada.
