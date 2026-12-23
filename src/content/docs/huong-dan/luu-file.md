---
title: Lưu file (bucket S3)
description: Mỗi environment có một bucket S3. Cách tạo, env var app nhận được, code mẫu cho backend.
sidebar:
  order: 6
---

App trên Embra không ghi file ra disk được, trừ `/tmp`, và `/tmp` mất sạch khi app restart. Vì vậy file người dùng upload như ảnh, video, tài liệu nên lưu vào **bucket S3 của Embra**. Bucket nằm cùng server tại Việt Nam và dùng giao thức S3, nên thư viện S3 nào cũng dùng được.

## Dung lượng bucket

Mỗi environment có **1 bucket**. Gói usage tính bucket 3.500đ mỗi GB dùng thật: [Gói, giới hạn và hoá đơn](/huong-dan/goi-gioi-han-va-hoa-don/#giá). Gói pool cũ: mỗi bucket lấy **512 MiB** từ disk của pool (gói dùng thử: 1 GiB), pool hết disk thì không tạo được bucket ([Pool chia thế nào](/huong-dan/goi-gioi-han-va-hoa-don/#pool-chia-thế-nào)).

Ghi vượt dung lượng thì bị từ chối. File trong bucket chưa có bản sao lưu, server hỏng nặng thì có thể mất. File nào quan trọng thì bạn giữ thêm một bản ở chỗ khác.

## Tạo bucket

1. Mở environment cần bucket → **"＋ Tạo mới"** → **"Bucket"** → **"Xác nhận tạo bucket"**.
2. Bấm **"Deploy"** ở trang Tổng quan hoặc push code. App chỉ nhận các biến `S3_*` **từ lần deploy tiếp theo**, nên bạn cần deploy một lần sau khi tạo bucket. Production chờ approve như mọi lần deploy.

- Mỗi bucket có key riêng, và key đó chỉ có quyền trên đúng bucket của nó.
- Khi bạn xoá environment, bucket và mọi file trong đó bị xoá theo.

## Env var app nhận được

| Biến | Giá trị | Dùng để |
|---|---|---|
| `S3_ENDPOINT` | địa chỉ nội bộ, ví dụ `http://10.200.x.1:3900` | **app đọc/ghi file** (nhanh, không ra internet) |
| `S3_PUBLIC_ENDPOINT` | `https://s3.embra.cloud` | **tạo link cho browser** (presigned URL) |
| `S3_BUCKET` | tên bucket | |
| `S3_REGION` | `garage` | |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | key riêng của bucket | |
| `S3_FORCE_PATH_STYLE` | `true` | bắt buộc dùng path-style |

Embra tự đặt các biến này, nên secret trùng tên sẽ bị ghi đè. Dashboard không hiện giá trị key.

:::caution[Hai endpoint, hai việc]
Browser **không** truy cập được `S3_ENDPOINT`. Link nào bạn gửi cho browser (ảnh, file download) phải được ký bằng client dùng `S3_PUBLIC_ENDPOINT`.
:::

## Code mẫu: Node.js (AWS SDK v3)

```js
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const base = {
  region: process.env.S3_REGION,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
};
// App đọc/ghi qua mạng nội bộ.
const s3 = new S3Client({ ...base, endpoint: process.env.S3_ENDPOINT });
// Chỉ dùng để ký link cho trình duyệt.
const s3Public = new S3Client({ ...base, endpoint: process.env.S3_PUBLIC_ENDPOINT });
const Bucket = process.env.S3_BUCKET;

// Lưu file người dùng gửi lên server (ví dụ từ multer/busboy).
export async function saveUpload(key, body, contentType) {
  await s3.send(new PutObjectCommand({ Bucket, Key: key, Body: body, ContentType: contentType }));
}

// Link xem/tải file, hết hạn sau 1 giờ. Dùng được trong <img src>, <video src>.
export function fileUrl(key) {
  return getSignedUrl(s3Public, new GetObjectCommand({ Bucket, Key: key }), { expiresIn: 3600 });
}
```

## Code mẫu: Python (boto3)

```python
import os, boto3
from botocore.config import Config

cfg = Config(s3={"addressing_style": "path"}, signature_version="s3v4")
common = dict(
    region_name=os.environ["S3_REGION"],
    aws_access_key_id=os.environ["S3_ACCESS_KEY_ID"],
    aws_secret_access_key=os.environ["S3_SECRET_ACCESS_KEY"],
    config=cfg,
)
s3 = boto3.client("s3", endpoint_url=os.environ["S3_ENDPOINT"], **common)
s3_public = boto3.client("s3", endpoint_url=os.environ["S3_PUBLIC_ENDPOINT"], **common)
bucket = os.environ["S3_BUCKET"]

s3.upload_fileobj(file_obj, bucket, "avatars/u123.webp", ExtraArgs={"ContentType": "image/webp"})
url = s3_public.generate_presigned_url("get_object", Params={"Bucket": bucket, "Key": "avatars/u123.webp"}, ExpiresIn=3600)
```

## Giới hạn hiện tại

| Chưa hỗ trợ | Làm thay |
|---|---|
| **Upload thẳng từ browser.** Bucket chưa có CORS, browser không PUT trực tiếp lên `s3.embra.cloud` được | Upload qua backend: browser gửi file cho app, app ghi vào bucket như `saveUpload` ở trên |
| **File public không cần ký.** Mọi link là presigned URL có hạn | Backend tạo link khi render trang, như `fileUrl` ở trên |
| **CDN riêng trước bucket** | — |

Nếu bạn đang dùng S3 bên ngoài (Cloudflare R2, AWS S3…) và cần các tính năng trên thì cứ giữ nguyên:

- Đặt `S3_*` của provider đó làm [secret](/huong-dan/secret/).
- **Không** tạo bucket Embra cho environment đó, vì bucket Embra ghi đè các biến `S3_*` này.
- Cho phép origin của app (`*.onembra.com`, domain riêng) trong CORS của bucket bên ngoài.
