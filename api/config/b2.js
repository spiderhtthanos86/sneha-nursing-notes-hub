const {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
} = require("@aws-sdk/client-s3");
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

function sanitizeFilenameBase(filenameBase) {
  return (
    String(filenameBase || "nursing-notes")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "") || "nursing-notes"
  );
}

/**
 * Generate a temporary 15-minute presigned download URL from private Backblaze B2 storage.
 * Automatically preserves .zip vs .pdf extension and content type.
 */
async function createPresignedPdfUrl(b2FileKey, filenameBase = "nursing-notes") {
  const bucket = process.env.B2_BUCKET_NAME;
  if (!bucket) {
    throw new Error("B2_BUCKET_NAME environment variable is not configured.");
  }
  if (!b2FileKey) {
    throw new Error("Note file key is missing.");
  }

  const safeName = sanitizeFilenameBase(filenameBase);
  const isZip = String(b2FileKey).toLowerCase().endsWith(".zip");
  const ext = isZip ? "zip" : "pdf";
  const contentType = isZip ? "application/zip" : "application/pdf";

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: b2FileKey,
    ResponseContentDisposition: `attachment; filename="${safeName}.${ext}"`,
    ResponseContentType: contentType,
  });

  const client = getB2Client();
  return getSignedUrl(client, command, { expiresIn: PRESIGN_EXPIRY_SECONDS });
}

/**
 * Generate a temporary 15-minute inline view URL for a 2-page sample PDF stored in B2.
 */
async function createPresignedSampleViewUrl(sampleB2Key, filenameBase = "sample-preview") {
  const bucket = process.env.B2_BUCKET_NAME;
  if (!bucket) {
    throw new Error("B2_BUCKET_NAME environment variable is not configured.");
  }
  if (!sampleB2Key) {
    throw new Error("Sample file key is missing.");
  }

  const safeName = sanitizeFilenameBase(filenameBase);

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: sampleB2Key,
    ResponseContentDisposition: `inline; filename="${safeName}-sample.pdf"`,
    ResponseContentType: "application/pdf",
  });

  const client = getB2Client();
  return getSignedUrl(client, command, { expiresIn: PRESIGN_EXPIRY_SECONDS });
}

/**
 * Generate a temporary 15-minute presigned PUT URL so the Admin UI can upload PDFs or ZIPs
 * directly from the browser to Backblaze B2 (bypassing Vercel's 4.5 MB body limit).
 */
async function createPresignedUploadUrl(b2FileKey, contentType = "application/pdf") {
  const bucket = process.env.B2_BUCKET_NAME;
  if (!bucket) {
    throw new Error("B2_BUCKET_NAME environment variable is not configured.");
  }
  if (!b2FileKey) {
    throw new Error("Target file key is required.");
  }

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: b2FileKey,
    ContentType: contentType,
  });

  const client = getB2Client();
  return getSignedUrl(client, command, { expiresIn: PRESIGN_EXPIRY_SECONDS });
}

module.exports = {
  PRESIGN_EXPIRY_SECONDS,
  createPresignedPdfUrl,
  createPresignedSampleViewUrl,
  createPresignedUploadUrl,
};
