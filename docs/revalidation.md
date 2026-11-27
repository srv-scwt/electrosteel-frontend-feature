# Making CMS edits appear immediately

The frontend caches rendered pages for 5 minutes (`CACHE_TTL`). Without the call
described here, an edit made in admin takes **up to 5 minutes plus one extra
page load** to appear — the first request after the cache expires still serves
the old copy while the new one is built in the background.

To make an edit appear on the very next page load, the CMS must call the
frontend's revalidation endpoint after every save.

This endpoint is already built and deployed. **The only missing piece is the
call from the CMS/admin side.**

---

## The call

```
POST https://www.electrosteel.com/api/revalidate
x-revalidate-secret: <REVALIDATE_SECRET>
Content-Type: application/json
```

The secret is the `REVALIDATE_SECRET` environment variable set on the frontend
server. Ask whoever manages the frontend deployment for its value; do not commit
it to the CMS repository.

### Simplest version — clear everything

Send no body. Every cached page is marked stale and rebuilt on next request.

```bash
curl -X POST https://www.electrosteel.com/api/revalidate \
  -H "x-revalidate-secret: $REVALIDATE_SECRET"
```

```json
{ "revalidated": true, "scope": "all", "now": "2026-11-26T09:00:00.000Z" }
```

**This is the recommended starting point.** There are no tag names to get wrong,
pages rebuild lazily as visitors hit them, and the site is small enough that the
cost is negligible. Move to targeted clearing later only if you need to.

### Targeted — clear one area

```bash
curl -X POST https://www.electrosteel.com/api/revalidate \
  -H "x-revalidate-secret: $REVALIDATE_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"tag":"about"}'
```

Accepted body shapes:

| Body | Effect |
|---|---|
| *(empty)* | everything |
| `{"tag":"about"}` | every request under the About area |
| `{"tag":["about","home"]}` | several areas |
| `{"path":"/about"}` | one rendered page |
| `{"path":"/","tag":"home"}` | both |

`path` is a **frontend page URL** (`/about`). `tag` is an **API area name** (see
the table below). They are different things — mixing them up is the most common
mistake.

The secret may also be sent as `{"secret":"..."}` in the body or `?secret=...`
in the query string, but the header is preferred: it stays out of access logs.

`GET` works identically to `POST` and is useful for a quick manual check from a
browser.

---

## Tag names

A tag is the **second segment of the API path**, so `/frontend/about/...`
becomes `about`. These are the only valid tags:

| Tag | Covers |
|---|---|
| `about` | 12 About endpoints |
| `blogs` | blog posts |
| `careers` | careers and global settings |
| `events` | events |
| `global-presence` | global presence |
| `home` | home page, social icons, social data |
| `investor` | investor relations, nodal officer, Srikalahasthi |
| `products` | 12 product endpoints **and every page's SEO title/description** |
| `quality-certificate` | quality certificates |
| `sustainability` | 8 sustainability endpoints |

Two things to note:

- **Page titles and descriptions all sit under `products`**, because the SEO
  endpoint is `/frontend/products/other-products-all?category=seo...`. Editing
  the SEO text for an About page and sending `{"tag":"about"}` will **not**
  refresh its title. Send `{"tag":"products"}`, or just clear everything.
- `all` is also a valid tag and is equivalent to sending no body.

---

## ⚠️ A wrong tag reports success

An unknown tag returns `{"revalidated": true}` and clears nothing:

```
POST {"tag":"about-us-page"}  ->  {"revalidated":true,"tags":["about-us-page"]}
                                   ...but nothing was actually cleared
```

So "the webhook returns 200" is **not** proof that it works. Verify with the
check below instead.

---

## Responses

| Status | Body | Meaning |
|---|---|---|
| 200 | `{"revalidated":true,...}` | accepted (see the warning above) |
| 401 | `{"revalidated":false,"error":"Invalid secret"}` | wrong or missing secret |
| 500 | `{"revalidated":false,"error":"REVALIDATE_SECRET is not configured"}` | not set on the frontend server |
| 500 | `{"revalidated":false,"error":"Revalidation failed"}` | unexpected error |

Log non-200 responses. A silently failing webhook looks exactly like no webhook
at all.

### Retry on 5xx — this happens in practice

Production sits behind Apache, which occasionally returns a **502 Proxy Error**
instead of reaching the app:

```
<title>502 Proxy Error</title>
Reason: Error reading from remote server
Apache/2.4.58 (Ubuntu) Server at www.electrosteel.com Port 443
```

This was seen once in five calls on 2026-11-26; every other call succeeded in
~0.14s, so it is intermittent rather than a code fault. But a dropped
revalidation silently leaves stale content, so the integration must:

- treat **only** `200` with `{"revalidated": true}` as success;
- retry once or twice on any 5xx, after a short delay (1–2s);
- log every failure, so a rising rate of 502s can be spotted and fixed at the
  proxy rather than hidden behind retries.

---

## Examples

### PHP

```php
function revalidateFrontend(?array $payload = null): void {
    $ch = curl_init('https://www.electrosteel.com/api/revalidate');
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 10,
        CURLOPT_HTTPHEADER     => [
            'x-revalidate-secret: ' . getenv('REVALIDATE_SECRET'),
            'Content-Type: application/json',
        ],
        CURLOPT_POSTFIELDS     => $payload ? json_encode($payload) : '',
    ]);

    $body   = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($status !== 200) {
        error_log("Frontend revalidation failed (HTTP $status): $body");
    }
}

// After any content save:
revalidateFrontend();                    // clear everything
// revalidateFrontend(['tag' => 'about']);  // or just one area
```

### Node

```js
async function revalidateFrontend(payload) {
  const res = await fetch("https://www.electrosteel.com/api/revalidate", {
    method: "POST",
    headers: {
      "x-revalidate-secret": process.env.REVALIDATE_SECRET,
      "Content-Type": "application/json",
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });

  if (!res.ok) {
    console.error("Frontend revalidation failed:", res.status, await res.text());
  }
}
```

Call it **after** the database write commits, not before. Treat failures as
non-fatal: log them, but never block the editor's save.

---

## Verifying it works

Do not trust the 200. Check that the page actually changed:

1. Edit something visible in admin and save.
2. Confirm the webhook fired (check your logs for a 200).
3. Load the page. The change should be there on the **first** load.

To watch the cache flip directly:

```bash
# before: HIT
curl -sI https://www.electrosteel.com/about | grep -i x-nextjs-cache

curl -X POST https://www.electrosteel.com/api/revalidate \
  -H "x-revalidate-secret: $REVALIDATE_SECRET" \
  -H "Content-Type: application/json" -d '{"path":"/about"}'

# immediately after: MISS   (cleared, rebuilding)
curl -sI https://www.electrosteel.com/about | grep -i x-nextjs-cache
# next call: HIT            (rebuilt, now serving new content)
curl -sI https://www.electrosteel.com/about | grep -i x-nextjs-cache
```

`HIT -> MISS -> HIT` is the signature of a working revalidation. If it stays
`HIT` throughout, nothing was cleared — most likely a tag name that does not
match the table above.

---

## Notes

- The 5-minute TTL stays in place as a safety net. If the webhook ever fails,
  content is still at most 5 minutes stale rather than frozen.
- If the frontend is ever scaled to more than one instance, a revalidation
  reaches only the instance that receives it. At that point the deployment needs
  a shared cache handler, or the load balancer needs to fan the call out to
  every instance. As of 2026-11-26 production serves a single consistent cached
  copy, so this is not yet a concern.
- CloudFront sits in front of the site but does not cache HTML
  (`x-cache: Miss from cloudfront`), so no CDN invalidation is needed.
