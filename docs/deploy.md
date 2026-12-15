<!-- last_verified: 2026-12-14 -->
# Deploy the starter kit

Configure the [B2 bucket and credentials](setup-b2.md) and allow the deployed
web origin in the bucket's CORS settings. Browser uploads use presigned PUTs to
B2, so they bypass the host's request body limit. The kit defaults to a 100 MB
upload limit.

An authorized human must approve the deployment. The starter API has
bucket-wide access and ships without authentication. Use an isolated test
bucket and a scoped application key for previews. Add access controls before
exposing the adapted API publicly.

<!-- gen:begin deploy-targets -->
## Vercel

The web app and API share one project and origin. The web app serves `/` and the API serves `/api`.

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbackblaze-b2-samples%2Fvibe-coding-starter-kit&project-name=vibe-coding-starter-kit&repository-name=vibe-coding-starter-kit&demo-title=Vibe%20Coding%20Starter%20Kit&demo-description=A%20well-engineered%20full-stack%20foundation%20(dashboard%2C%20drag-and-drop%20upload%20and%20a%20file%20browser)%20with%20Backblaze%20B2%20storage%20already%20wired%20in%2C%20so%20builders%20skip%20the%20boilerplate%20loop.&demo-image=https%3A%2F%2Fraw.githubusercontent.com%2Fbackblaze-b2-samples%2Fvibe-coding-starter-kit%2Fmain%2Fdocs%2Fimages%2Fb2-starterkit-dashboard1.png&env=B2_APPLICATION_KEY_ID%2CB2_APPLICATION_KEY%2CB2_BUCKET_NAME%2CB2_REGION&envDescription=B2%20credentials%20and%20bucket&envLink=https%3A%2F%2Fgithub.com%2Fbackblaze-b2-samples%2Fvibe-coding-starter-kit%2Fblob%2Fmain%2Finfra%2Fvercel%2FREADME.md)

Follow the [Vercel delivery contract](../infra/vercel/README.md) for environment variables, verification, and rollback.

## Railway

Follow the [Railway delivery contract](../infra/railway/README.md) to deploy the web and API as separate services.
<!-- gen:end deploy-targets -->
