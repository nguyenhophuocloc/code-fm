const FREESOUND_API_KEY = process.env.NEXT_PUBLIC_FREESOUND_API_KEY;
console.log(FREESOUND_API_KEY);
export async function getFreesoundUrl(query: string) {
  try {
    const response = await fetch(
      `https://freesound.org/apiv2/search/text/?query=${encodeURIComponent(
        query
      )}&token=${FREESOUND_API_KEY}&filter=duration:[10.0 TO 90.0]&fields=previews&page_size=1`
    );

    if (!response.ok) {
      throw new Error(`Freesound API error: ${response.status}`);
    }

    const data = await response.json();

    // Kiểm tra xem results có tồn tại và có phần tử nào không
    if (data && data.results && data.results.length > 0) {
      const firstResult = data.results[0];
      // Kiểm tra tiếp xem previews có tồn tại không
      return (
        firstResult.previews?.['preview-hq-mp3'] ||
        firstResult.previews?.['preview-lq-mp3'] ||
        null
      );
    }

    console.warn(`No results found for query: ${query}`);
    return null;
  } catch (error) {
    console.error('Freesound Fetch Error:', error);
    return null;
  }
}
