<!-- last_verified: 2026-12-14 -->
# Set up Backblaze B2

Run `pnpm run setup` from the repository root to create `.env` before adding
credentials. If you need an account, follow the [quick start](../README.md#quick-start).

## Bucket and credentials

<!-- gen:begin b2-credentials -->
Open the [Backblaze B2 console](https://secure.backblaze.com/b2_buckets.htm?utm_source=github&utm_medium=referral&utm_campaign=ai_artifacts&utm_content=b2ai-oss-start) and create a private bucket.
Create a `Read and Write` application key restricted to that bucket.
Copy the key when it is created. B2 displays the application key only once.

Open the repository's `.env` file and fill in these required values:

- `B2_APPLICATION_KEY_ID`: B2 application key ID (**keyID** in the B2 console)
- `B2_APPLICATION_KEY`: B2 application key (**applicationKey**): shown once at creation
- `B2_BUCKET_NAME`: bucket unique name (**Bucket Unique Name** in the B2 console)
- `B2_REGION`: the region inside the bucket's **Endpoint** (`s3.<region>.backblazeb2.com`); the S3 endpoint is derived from it
<!-- gen:end b2-credentials -->

See the Backblaze guides for [creating a bucket](https://www.backblaze.com/docs/cloud-storage-create-and-manage-buckets)
and [creating application keys](https://www.backblaze.com/docs/cloud-storage-create-and-manage-app-keys).
The repository's [.env.example](../.env.example) documents optional settings.
Keep keys in `.env` locally and use the platform's environment settings when
[deploying](deploy.md).

## Allow browser uploads

The browser sends file bytes directly to B2, so the bucket must allow the
origin printed by `pnpm dev`, normally `http://localhost:3000`. Add a bucket CORS
rule allowing that exact origin, `GET`, `PUT`, and `HEAD`, and the
`content-type` header. An origin includes the scheme, host, and port, with no
trailing slash.

From the repository root, use the included helper to preview the rule:

```bash
services/api/.venv/bin/python services/api/scripts/setup_b2_cors.py --origin http://localhost:3000
```

Rerun with `--apply` to save it if the configured key can manage bucket CORS.
Otherwise, add the rule in the B2 console with an account that can manage the
bucket. Pass each origin with its own `--origin` flag if the same bucket serves
multiple environments. The helper replaces the rule it manages and preserves
the bucket's other rules.

## Clean up a test bucket

Deleting a file from the app removes it from the current file list. Check the
B2 console for retained file versions. For a bucket created only for testing,
remove those versions, delete the empty bucket, and revoke its application key
when you are finished.
