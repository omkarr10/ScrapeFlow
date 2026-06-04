import { NextRequest, NextResponse } from "next/server";

const pickFileExtension = (contentType: string): string => {
  if (contentType.includes("png")) return "png";
  if (contentType.includes("webp")) return "webp";
  if (contentType.includes("gif")) return "gif";
  if (contentType.includes("jpeg") || contentType.includes("jpg")) return "jpg";
  if (contentType.includes("avif")) return "avif";
  return "jpg";
};

export async function GET(request: NextRequest) {
  const imageUrl = request.nextUrl.searchParams.get("url");

  if (!imageUrl) {
    return NextResponse.json(
      { error: "Missing url parameter" },
      { status: 400 },
    );
  }

  try {
    const parsed = new URL(imageUrl);
    const upstream = await fetch(parsed.toString(), { cache: "no-store" });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: "Failed to fetch image" },
        { status: 500 },
      );
    }

    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    const extension = pickFileExtension(contentType);
    const filename = `image-${Date.now()}.${extension}`;

    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename=\"${filename}\"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to proxy image" },
      { status: 500 },
    );
  }
}
