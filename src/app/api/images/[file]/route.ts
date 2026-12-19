import { getSessionUser } from "@/modules/auth";
import { readImage } from "@/shared/storage/images";

/** Serves product pictures to signed-in users only. File names are validated by readImage. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  if (!(await getSessionUser())) return new Response(null, { status: 401 });

  const image = await readImage((await params).file);
  if (!image) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(image.bytes), {
    headers: {
      "Content-Type": image.contentType,
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
