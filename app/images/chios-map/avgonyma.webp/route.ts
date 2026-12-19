const imageUrl = "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/%CE%86%CF%80%CE%BF%CF%88%CE%B7_%CE%91%CE%BD%CE%AC%CE%B2%CE%B1%CF%84%CE%BF%CF%82%2C_%CE%A7%CE%AF%CE%BF%CF%82_01.jpg/960px-%CE%86%CF%80%CE%BF%CF%88%CE%B7_%CE%91%CE%BD%CE%AC%CE%B2%CE%B1%CF%84%CE%BF%CF%82%2C_%CE%A7%CE%AF%CE%BF%CF%82_01.jpg";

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
      "X-Image-Attribution": "Vgargan / Wikimedia Commons / CC BY-SA 4.0",
    },
  });
}
