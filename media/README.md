# Website-owned media feed

Add each approved media file to this folder, then add an entry at the top of `/media-feed.json` in the `posts` array. Publish the site and verify playback.

Example:
```json
{"type":"video","file":"/media/example.mp4","poster":"/media/example.jpg","alt":"Descriptive video label","date":"2026-12-17","caption":"Full approved caption."}
```

Only `type` and `file` are required. Use `video` or `image`; MP4 (H.264/AAC) works broadly. Files and posters must be served from this website. Use real dates/captions when available. Manifest order is newest-first; the feed displays nine posts at a time.

Published media is public. Keep originals in a separate private backup. For a large archive, use dedicated owner-controlled video storage rather than accumulating indefinitely large files in Git.
