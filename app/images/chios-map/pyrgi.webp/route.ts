const imageUrl = "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/Pyrgi_house1.JPG/960px-Pyrgi_house1.JPG";

export const revalidate = 86400;

// Photo for the Chios map card, served from Wikimedia Commons like app/images/beaches/*.
export async function GET() {
  const response = await fetch(imageUrl, { next: { revalidate: 86400 } });

  if (!response.ok) {
    return new Response("Image unavailable", { status: 502 });
  }

  return new Response(await response.arrayBuffer(), {
    headers: {
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
      "Content-Type": "image/jpeg",
      "X-Image-Attribution": "Kostisl / Wikimedia Commons / Public domain",
    },
  });
}
