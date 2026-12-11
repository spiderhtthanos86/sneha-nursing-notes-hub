const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const PRESIGN_EXPIRY_SECONDS = 900; // 15 minutes

let s3Client = null;

function getB2Client() {
  if (s3Client) return s3Client;

  const { B2_ENDPOINT, B2_REGION, B2_KEY_ID, B2_APPLICATION_KEY } = process.env;
  if (!B2_ENDPOINT || !B2_REGION || !B2_KEY_ID || !B2_APPLICATION_KEY) {
    throw new Error("Backblaze B2 environment variables are not fully configured.");
  }

  s3Client = new S3Client({
    endpoint: B2_ENDPOINT,
    region: B2_REGION,
    forcePathStyle: true,
    credentials: {
      accessKeyId: B2_KEY_ID,
      secretAccessKey: B2_APPLICATION_KEY,
    },
  });

  return s3Client;
}

/**
 * Generate a temporary 15-minute presigned download URL from private Backblaze B2 storage.
 */
async function createPresignedPdfUrl(b2FileKey, filenameBase = "nursing-notes") {
  const bucket = process.env.B2_BUCKET_NAME;
  if (!bucket) {
    throw new Error("B2_BUCKET_NAME environment variable is not configured.");
  }
  if (!b2FileKey) {
    throw new Error("Note file key is missing.");
  }

  const safeName =
    String(filenameBase)
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "") || "nursing-notes";

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: b2FileKey,
    ResponseContentDisposition: `attachment; filename="${safeName}.pdf"`,
    ResponseContentType: "application/pdf",
  });

  const client = getB2Client();
  return getSignedUrl(client, command, { expiresIn: PRESIGN_EXPIRY_SECONDS });
}

module.exports = {
  PRESIGN_EXPIRY_SECONDS,
  createPresignedPdfUrl,
};
