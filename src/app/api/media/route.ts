import { PutObjectCommand } from "@aws-sdk/client-s3";
import { requireProfileForApi } from "@/lib/auth";
import { getR2, mediaOwner } from "@/lib/r2";

const MAX_SIZE = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const profile = await requireProfileForApi();
  if (!profile) return Response.json({ error: "Sign in to upload a photo." }, { status: 401 });

  const length = Number(request.headers.get("content-length"));
  if (!Number.isFinite(length) || length <= 0 || length > MAX_SIZE + 65536) {
    return Response.json({ error: "Choose an image under 5 MB." }, { status: 413 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || !file.size || file.size > MAX_SIZE) {
      return Response.json({ error: "Choose an image under 5 MB." }, { status: 400 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const type = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
      ? "image/jpeg"
      : bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
        ? "image/png"
        : bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP"
          ? "image/webp"
          : null;
    if (!type) return Response.json({ error: "Use a JPEG, PNG, or WebP image." }, { status: 400 });

    const id = crypto.randomUUID();
    const { client, bucket } = getR2();
    await client.send(new PutObjectCommand({
      Bucket: bucket,
      Key: `images/${id}`,
      Body: bytes,
      ContentType: type,
      Metadata: { owner: mediaOwner(profile.id) },
    }));
    return Response.json({ url: `/api/media/${id}` }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && (error.name === "AccessDenied" || error.name === "InvalidAccessKeyId" || error.name === "SignatureDoesNotMatch")) {
      console.error("R2 upload authorization failed:", error.name);
      return Response.json({ error: "Image storage access is not configured correctly. Please contact the site administrator." }, { status: 503 });
    }
    console.error("R2 photo upload failed", error instanceof Error ? error.name : "unknown error");
    return Response.json({ error: "Could not upload the photo. Please try again." }, { status: 500 });
  }
}
