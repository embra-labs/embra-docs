---
title: Custom domains
description: Point your domain at your app, DNS records to add, HTTPS, what to watch for on Cloudflare.
sidebar:
  order: 7
---

Each workspace allows up to **5** custom domains (free plan and trial: none). A staging or preview environment with a verified custom domain is charged the database fee as production: [Plans, limits and invoices](/en/huong-dan/goi-gioi-han-va-hoa-don/#how-invoices-are-computed).

The 5 is counted across all environments of the workspace. **Each name counts as one domain**, so `shop.vn` and `www.shop.vn` are two domains.

## Steps

1. Open **Cài đặt → Domain** (settings, domain), enter the domain (for example `www.shop.vn` or `shop.vn`) → **"Thêm domain"** (add domain).
2. Add the records Embra shows at your DNS provider:

   | Type | Name | Value |
   |---|---|---|
   | TXT | `_embra-challenge.www.shop.vn` | `embra-verify=…` (Embra shows the value) |
   | CNAME | `www` | the app address, like `<app>-production-<code>.onembra.com` |

   **Root domain** (`shop.vn`, no `www`): use an **A** record to the IP Embra shows instead of the CNAME.

   ![Domain www.shop.vn waiting for DNS, with the TXT and CNAME records to add](../../../../assets/screens/domain-rieng-records.png)
3. Wait for DNS to update, usually 5–30 minutes, then click **"Kiểm tra"** (check). If it doesn't pass yet, wait and check again.
4. Once verified you have nothing more to do: HTTPS is issued automatically on the first request to the domain, usually within a minute.

:::caution[Using Cloudflare?]
Keep the cloud icon **grey (DNS only)** for these records. If the proxy is on (orange cloud), Embra can't verify the domain or issue HTTPS.
:::

## Keep the TXT record

**Don't delete the TXT record after verification.** Embra re-checks this record every 24 hours. If it can't find the record 3 times in a row, Embra stops serving that domain. Temporary network errors don't count as a missing record.

## Notes

- To use both `shop.vn` and `www.shop.vn`, add both. Embra doesn't redirect between the two names yet, so set a redirect at your domain provider.
- Wildcard domains (`*.shop.vn`) and uploading your own certificate are not supported yet.
- A domain can only be attached to one app on Embra.
- A domain that is never verified is dropped after 7 days.
- Each domain can be checked at most once every 30 seconds.
