---
title: Rollback và restore backup
description: Rollback code khi bản mới lỗi, restore database về một mốc thời gian, export data.
sidebar:
  order: 11
---

## Nên dùng cách nào?

| Bạn gặp | Dùng | Đụng tới data? | Cần approve? |
|---|---|---|---|
| Bản mới lỗi, data vẫn đúng | Rollback | Không | Không |
| Một lệnh `UPDATE` ghi sai, data ghi sau đó cần giữ | [Undo từng dòng](/huong-dan/undo-tung-dong/): đang tắt | Chỉ các dòng bị sửa sai, qua migration gate | Owner hoặc Admin |
| Data bị xoá hoặc ghi sai diện rộng | Restore backup | Có: data ghi sau mốc chọn bị mất | Owner hoặc Admin |
| Mang app + data đi nơi khác | Export | Không | Chỉ Owner, Admin tạo được |

## Rollback về bản trước

Rollback chạy lại bản deploy **ngay trước** bản đang chạy: khởi động, health check, chuyển traffic. Data trong database không bị tua lại.

- Owner, Admin, Developer đều rollback được.
- Không cần approve, kể cả production, vì bản đó đã từng được approve và chạy.

1. Mở environment, tìm dải **"Lịch sử & restore"** ở đầu trang.
2. Bấm **"Rollback"**. Nút chỉ hiện khi đã có ít nhất 2 lần deploy thành công, vì cần có bản trước để rollback về, và bị khoá khi đang có operation khác chạy.
3. Production: gõ tên environment rồi bấm **"Rollback"** trong hộp thoại.
4. Embra mở trang chi tiết operation. Bản cũ nhận traffic khi trạng thái là **"Deploy thành công"**.

![Dải Lịch sử & restore với nút Rollback và Restore dữ liệu…](../../../assets/screens/rollback-rail.png)

Web chỉ lùi đúng một bản. Rollback production chỉ làm trên web: CLI bị từ chối với token `embra login` ([`HUMAN_REQUIRED`](/loi/#human_required)). Về bản cũ hơn thì dùng CLI, trên staging và preview:

```sh
embra rollback --env <project>/<env> --to <release_id>
```

- `release_id` (dạng `rel_…`): bản đang chạy in ở dòng `release đang chạy:` của `embra status --env <project>/<env>`; bản cũ hơn nằm ở `data.release_id` của event `deploy.healthy` trong `embra events --env <project>/<env> --json`.
- Chỉ về được release **đã từng chạy** trong environment này và đã bị thay (`retired`). Các kiểm tra như rollback thường: migration chạy sau bản đó, secret đã revoke.

### Bấm rollback lần thứ hai

Rollback tạo một bản mới, và "bản trước" của nó chính là bản lỗi bạn vừa rời. Bấm **"Rollback"** lần nữa sẽ **đưa bản lỗi trở lại**, không lùi thêm. Muốn sửa tiếp thì push commit mới.

### Khi Embra từ chối rollback

Embra kiểm tra trước khi làm, nên bị từ chối thì app đang chạy không bị đụng tới.

| Lý do | Mã lỗi | Cách xử lý |
|---|---|---|
| Có migration chạy sau bản đó | [`ROLLBACK_INCOMPATIBLE`](/loi/#rollback_incompatible) | Sửa bằng commit mới chạy được với schema hiện tại |
| Secret bản đó dùng đã bị thu hồi | [`SECRET_REVOKED`](/loi/#secret_revoked) | Deploy bản mới với secret hiện tại |
| Đang có operation khác chưa xong | [`OPERATION_IN_PROGRESS`](/loi/#operation_in_progress) | Chờ operation đó xong |
| Environment bị chặn sau sự cố | [`ENVIRONMENT_BLOCKED`](/loi/#environment_blocked) | Liên hệ đội Embra |
| Bản đang chạy là bản đầu tiên, hoặc environment đang tạm dừng | [`INVALID_INPUT`](/loi/#invalid_input) | Không có bản trước để rollback / bật lại environment trước |

Rollback chỉ trả code, không trả schema. Code cũ có thể không chạy trên schema mới, nên Embra chặn khi migration đã chạy tiếp.

## Backup của database

Đã chuyển sang [Backup và kiểm restore](/huong-dan/backup-va-kiem-khoi-phuc/#backup-của-database).

### Khoá backup offsite

Đã chuyển sang [Backup và kiểm restore](/huong-dan/backup-va-kiem-khoi-phuc/#khoá-backup-offsite).

<a id="khôi-phục-database-về-một-mốc-thời-gian"></a>

## Restore database về một mốc thời gian

Restore có hai bước: xem trước rồi mới chuyển app.

```
Bước 1: Tạo bản restore        Bước 2: Chuyển sang bản này
(Owner, Admin, Developer)        (Owner hoặc Admin, trong 2 giờ)
database mới chạy song song  →   app dùng database mới
app vẫn dùng database cũ         database cũ giữ 72 giờ, chỉ đọc
```

**Bước 1. Tạo bản restore**

1. Trên dải **"Lịch sử & restore"**, bấm **"Restore dữ liệu…"** (hoặc **"Xem mốc restore"** ở trang Tổng quan).
2. Xem khoảng restore được, từ **"Mốc sớm nhất"** tới **"Mốc mới nhất"**.
3. Nhập **Mốc restore** trong khoảng đó, theo giờ máy của bạn.
4. Bấm **"Tạo bản restore"**. Embra dựng database mới từ mốc đó; database đang chạy chưa bị đụng tới.

![Hộp thoại Restore dữ liệu: mốc sớm nhất, mốc mới nhất và ô Mốc restore](../../../assets/screens/rollback-restore.png)

**Bước 2. Chuyển sang bản restore** (Owner hoặc Admin)

1. Bản restore sẵn sàng thì trang operation hiện **"Chuyển sang bản restore"**, kèm số dòng ước tính của từng bảng.
2. Gõ tên environment để xác nhận.
3. Bấm **"Chuyển sang bản này"**, hoặc **"Huỷ bản restore"** nếu không dùng.
4. Embra chuyển app sang database mới, không dừng app.

Người chuyển phải login web trong vòng 12 giờ. Bạn có 2 giờ để chuyển; quá 2 giờ thì Embra huỷ và dọn bản restore, và bạn làm lại từ bước 1.

:::caution[Data ghi sau mốc chọn sẽ mất]
Database mới chỉ có data tới mốc bạn chọn, nên mọi thứ app ghi sau mốc đó không có trong database mới. Trong lúc chuyển, database cũ thành read-only, vì vậy app có thể báo lỗi ghi vài giây.
:::

<a id="quay-lại-database-cũ-sau-khi-khôi-phục"></a>

### Quay lại database cũ sau khi restore

Database cũ được giữ **72 giờ** sau khi chuyển (miễn phí và dùng thử: 24 giờ). Trong thời gian đó, rollback về bản deploy chạy trước lúc restore sẽ đưa app về database cũ.

- Chỉ Owner hoặc Admin, và phải là người thật (session web trong 12 giờ).
- Hết thời gian giữ thì database cũ bị xoá: rollback báo [`ROLLBACK_DB_GONE`](/loi/#rollback_db_gone).
- Đã có migration chạy trên database mới sau lúc chuyển: rollback bị chặn với [`ROLLBACK_INCOMPATIBLE`](/loi/#rollback_incompatible).

:::danger[Mất data ghi trên database mới]
Chuyển về database cũ nghĩa là bỏ mọi thứ app đã ghi vào database mới kể từ lúc chuyển, và bạn không lấy lại được phần đó.
:::

<a id="khi-không-khôi-phục-được"></a>

### Khi không restore được

| Bạn thấy | Mã lỗi | Cách xử lý |
|---|---|---|
| Mốc nằm ngoài khoảng, hoặc chưa có backup | [`RESTORE_POINT_UNAVAILABLE`](/loi/#restore_point_unavailable) | Chọn mốc giữa **"Mốc sớm nhất"** và **"Mốc mới nhất"** |
| Có migration chạy sau mốc đã chọn | [`MIGRATION_AFTER_RESTORE_POINT`](/loi/#migration_after_restore_point) | Chọn mốc sau migration đó |
| Backup không tới được đúng mốc | [`RESTORE_SHORT`](/loi/#restore_short) | Email hello@embra.cloud |
| Operation hiện **"Cần đội Embra hỗ trợ"** | [`RECOVERY_REQUIRED`](/loi/#recovery_required) | Đừng xoá environment; email kèm mã operation |

Environment đang tạm dừng hoặc database đang dừng thì không restore được; bật lại trước.

## Export dữ liệu

Export tạo một bundle gồm image, manifest, file `pg_dump` và danh sách object của bucket. Bundle không chứa giá trị secret.

1. Mở **"Cài đặt"** → **"Dữ liệu"** → **"Export"**.
2. Cần cả file trong bucket thì tick **"Kèm nội dung object của bucket"**.
3. Bấm **"Tạo export"**.
4. Export xong, bấm **"Tải bundle"**.

| Mục | Chi tiết |
|---|---|
| Ai làm được | Chỉ Owner hoặc Admin. Export production cần session web login trong 12 giờ |
| Tự xoá | Sau 24 giờ |
| Vượt giới hạn dung lượng | [`QUOTA_EXCEEDED`](/loi/#quota_exceeded) |

## Dùng CLI

Lệnh tương ứng ([cài CLI](/cli/cai-dat/)). `embra rollback` chỉ chạy trên staging và preview, `embra export` chỉ làm trên web; `embra db restore` vẫn tạo được bản restore cho production:

```sh
embra rollback --env <project>/<env> [--to <release_id>]
embra db restore-points --env <project>/<env>
embra db restore --env <project>/<env> --to 2026-11-01T08:30:00+07:00
```

`embra db restore` chỉ tạo bản restore. Bước chuyển vẫn cần Owner hoặc Admin approve, nên sau lệnh này bạn vào console (hoặc nhờ Owner hoặc Admin) để chuyển.

## Xem thêm

- [Backup và kiểm restore](/huong-dan/backup-va-kiem-khoi-phuc/)
- [Undo từng dòng](/huong-dan/undo-tung-dong/)
- [Runbook sự cố](/huong-dan/runbook-su-co/)
- [Database và migration](/huong-dan/database-va-migration/)
- [Xem log và theo dõi app](/huong-dan/log-va-theo-doi/)
- [Rollback và restore: mã lỗi](/loi/#rollback-và-restore)
- [Thành viên và phân quyền](/workspace/phan-quyen/)
