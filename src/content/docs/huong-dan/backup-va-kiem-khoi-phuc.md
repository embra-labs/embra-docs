---
title: Backup và kiểm khôi phục
description: Embra backup gì, restore thử bao lâu một lần, đọc trạng thái backup trên console, và khoá offsite không ai xoá được.
sidebar:
  order: 10
---

## Backup của database

Environment nào có Postgres cũng được backup tự động, không cần bật.

| Mục | Chi tiết |
|---|---|
| Liên tục | Mọi thay đổi được ghi lại (WAL), đẩy vào backup ít nhất mỗi phút |
| Bản đầy đủ | Mỗi 7 ngày, giữ 2 bản gần nhất |
| Khoảng restore được | Từ bản đầy đủ cũ nhất còn giữ tới khoảng 1–2 phút trước (database không có ghi mới: tới hiện tại). Database mới tạo: tính từ bản đầy đủ đầu tiên. Database chạy hơn 2 tuần: dài 7 tới 14 ngày, tuỳ lúc bản đầy đủ mới nhất chạy |
| Nơi lưu | Trên server, ổ đĩa riêng tách khỏi ổ chứa database, và bản copy trên object storage của Cloudfly tại Hà Nội (sync khoảng mỗi phút) |
| Restore thử | Gói trả phí: **mỗi ngày** Embra dựng lại database trên một bản sao cách ly (snapshot + WAL), kiểm toàn vẹn data (database tới 10 GiB) và đo thời gian khôi phục (RTO); **mỗi tuần** restore thử từ bản copy ngoài server. Gói dùng thử: 7 ngày và 30 ngày. Kết quả ở mục **Backup** trong dải trạng thái đầu trang environment |
| Kiểm backup | Mỗi giờ kiểm WAL trong backup còn liền mạch, mỗi ngày so file với bản copy ngoài server, sau mỗi bản đầy đủ kiểm checksum toàn bộ backup |

| Console hiện | Nghĩa |
|---|---|
| **"Restore thử đạt"** | Lần restore thử gần nhất thành công |
| **"Chưa restore thử"** | Database mới, chưa tới lần restore thử đầu tiên |
| **"Restore thử thiếu dữ liệu"** | Backup thiếu một đoạn ([`BACKUP_WAL_GAP`](/loi/#backup_wal_gap)) |
| **"Restore thử thất bại"** | Không dựng lại được từ backup. Đừng dựa vào khoảng restore, email hello@embra.cloud |
| **"Dữ liệu có trang hỏng"** | Restore thử dựng lại được, nhưng kiểm toàn vẹn thấy trang hỏng ngay trong database gốc ([`BACKUP_DATA_CORRUPT`](/loi/#backup_data_corrupt)). Đừng restore đè, email hello@embra.cloud |
| **"Kho backup thiếu dữ liệu"** | Lần restore thử gần nhất đạt, nhưng backup thiếu WAL, hỏng metadata hoặc bản copy ngoài server thiếu file, nên một số mốc thời gian chưa khôi phục được. Đội Embra đã nhận cảnh báo |

Chi tiết: **Kiến trúc** → bấm vào database → mục **Kiểm khôi phục**. Ở đó có lần restore thử gần nhất và RTO, kết quả từng lần kiểm backup, các lần kiểm 30 ngày qua, và nút **Kiểm ngay** (Owner, Admin, Developer).

## Khoảng restore được

Khoảng restore được là phần nằm giữa **"Mốc sớm nhất"** và **"Mốc mới nhất"** trong hộp thoại khôi phục. Cách restore ở [Rollback và khôi phục backup](/huong-dan/rollback-va-khoi-phuc/#khôi-phục-database-về-một-mốc-thời-gian).

- Database không có ghi mới kể từ backup gần nhất: **"Mốc mới nhất"** là thời điểm hiện tại, không đứng ở lần backup cuối.
- Hộp thoại hiện **"Chưa có database"** khi environment không có Postgres, và **"Chờ backup đầu tiên"** khi bản đầy đủ đầu tiên và WAL chưa xong. Với **"Chờ backup đầu tiên"** thì bạn chỉ cần chờ, không cần làm gì.

## Khoá backup offsite

Ở gói trả phí, bản copy ở Cloudfly được khoá bằng S3 Object Lock (chế độ COMPLIANCE). Trong thời gian khoá, **không ai xoá được bản đó, kể cả Embra**, và có key tài khoản Cloudfly hay quyền root trên server cũng không xoá được.

| Mục | Chi tiết |
|---|---|
| Thời gian khoá | 3 tới 4 ngày, gia hạn liên tục: còn dưới 3 ngày thì Embra đẩy lên lại 4 ngày (kiểm mỗi 10 phút) |
| Kiểm khoá | Mỗi giờ đọc khoá trực tiếp từ S3; mỗi ngày thử xoá một bản đã khoá, S3 phải từ chối |
| Gói dùng thử | Không khoá |
| Xoá environment | Bản ở Cloudfly hết khoá rồi tự xoá, theo thời hạn ở [chính sách bảo mật](https://embra.cloud/privacy/#xoa-env) |

Dòng khoá trong mục **Kiểm khôi phục**:

| Console hiện | Nghĩa |
|---|---|
| **"Backup offsite khoá tới &lt;ngày giờ&gt;, không ai xoá được trước lúc đó, kể cả Embra"** | Ngày lấy từ lần đọc khoá trên S3 gần nhất, không lấy từ sổ của Embra |
| **"S3 từ chối lệnh xoá thử &lt;thời điểm&gt;"** | Lần thử xoá hằng ngày bị S3 chặn: khoá có hiệu lực |
| **"Khoá backup offsite còn dưới 2 ngày"** | Gia hạn khoá không chạy. Đội Embra đã nhận cảnh báo |
| **"Backup offsite bị khoá dài bất thường, đội Embra đang kiểm"** | Có khoá dài hơn mức Embra đặt, nghĩa là có người khác đặt khoá |
| **"Lệnh xoá thử backup offsite không bị chặn, đội Embra đang kiểm"** | Lần thử xoá hằng ngày không bị S3 chặn |
| **"Chưa đọc được khoá backup offsite"** | Lần đọc khoá gần nhất lỗi hoặc đã quá 3 giờ. Không có nghĩa là mất khoá |
| **"Backup offsite chưa khoá (chỉ gói trả phí)"** | Database thuộc gói dùng thử |

CLI: `embra db insurance --env <project>/<env>` in dòng `Khoá offsite: …`; `--json` có `offsite_lock_state` (`locked`, `short`, `tampered`, `unknown`, `not_covered`) và `offsite_locked_until` trong `repo`.

Backup tạm ngừng khi database đang dừng hoặc environment bị chặn sau sự cố.

## Xem thêm

- [Rollback và khôi phục backup](/huong-dan/rollback-va-khoi-phuc/): restore về một mốc, export
- [Database](/huong-dan/database/)
- [Giới hạn hệ thống](/kien-truc/gioi-han-he-thong/)
- [Mã lỗi backup](/loi/)
