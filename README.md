# GHL social scheduler

Posts to Threads, X and other Social Planner accounts through GoHighLevel. Your GHL key lives only in GitHub repo secrets (or your own `.env`).

## One-time setup

1. In GHL, connect the account under **Marketing → Social Planner** (Threads connects with your Instagram login).
2. In this repo: **Settings → Secrets and variables → Actions → New repository secret**, add:
   - `GHL_TOKEN`: your GHL private integration token (needs the social-media-posting scopes)
   - `GHL_LOCATION_ID`: your sub-account (location) ID
   - `GHL_USER_ID`: your GHL user ID

## Posting

Push a file into `queue/` and it posts. The file moves to `sent/` (or `failed/`) with a `.log` next to it.

```json
{ "platform": "threads", "at": "now", "gap": 5, "posts": ["Post text"] }
```

- `platform`: threads (default), x, instagram, facebook, linkedin, tiktok
- `at`: `now` (2 minutes out) or an ISO time like `2026-12-07T15:00:00Z`
- `posts`: one entry per post; several go out `gap` minutes apart (GHL can't post true reply threads)

Push an empty `queue/accounts.request` to write your connected accounts to `status/accounts.txt`.

You can also run it from the **Actions** tab: **Manual run** (dry run is on by default).

## Locally

Put the three settings in `.env`, then:

```
node src/schedule.js accounts
node src/schedule.js post posts/message-2-thread.json --platform threads --at now --dry-run
```
