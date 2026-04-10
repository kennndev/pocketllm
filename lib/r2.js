const { S3Client, GetObjectCommand, HeadObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const SIGNED_URL_EXPIRY_SECONDS = Number(process.env.SIGNED_URL_EXPIRY_SECONDS || 3600);

// Lazily instantiated so the module can be imported without env vars present at
// build time. The client is created on first use, i.e. inside a live request.
let _s3 = null;

function getS3() {
  if (!_s3) {
    _s3 = new S3Client({
      region: "auto",
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
      },
    });
  }
  return _s3;
}

async function buildSignedDownload(model) {
  const s3 = getS3();

  const head = await s3.send(
    new HeadObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: model.key })
  );

  const signedUrl = await getSignedUrl(
    s3,
    new GetObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: model.key,
      ResponseContentDisposition: `attachment; filename="${model.fileName}"`,
    }),
    { expiresIn: SIGNED_URL_EXPIRY_SECONDS }
  );

  return {
    url: signedUrl,
    contentLength: head.ContentLength ?? null,
    contentType: head.ContentType ?? null,
    eTag: head.ETag ?? null,
    lastModified: head.LastModified ?? null,
  };
}

module.exports = { buildSignedDownload, SIGNED_URL_EXPIRY_SECONDS };
