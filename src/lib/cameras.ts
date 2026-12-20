import Papa from 'papaparse';

export interface CameraItem {
  slug: string;
  title: string;
  genre: string;
  prefecture: string;
  lat: string;
  lng: string;
  youtube_id: string;
  official_url: string;
  description: string;
  affiliate_url: string;
  affiliate_label: string;
}

const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vT5uXCsQXyL_ggWEnH8xAb7E-kqs0z5WyKmqEKVkHUOXRw-d1CYeiz789rSVNYtTLnYzmvzMZ7K7c8B/pub?output=csv';

export async function getAllCameras(): Promise<CameraItem[]> {
  const response = await fetch(SHEET_CSV_URL);
  const csvText = await response.text();

  const parsed = Papa.parse<string[]>(csvText, {
    header: false,
    skipEmptyLines: true,
  });

  return parsed.data
    .map((cols) => ({
      slug: (cols[0] || '').trim(),
      title: (cols[1] || '').trim(),
      genre: (cols[2] || '').trim(),
      prefecture: (cols[3] || '').trim(),
      lat: (cols[4] || '').trim(),
      lng: (cols[5] || '').trim(),
      youtube_id: (cols[6] || '').trim(),
      official_url: (cols[7] || '').trim(),
      description: (cols[8] || '').trim(),
      affiliate_url: (cols[9] || '').trim(),
      affiliate_label: (cols[10] || '').trim(),
    }))
    // もし1行目にヘッダー（slug）が入っていても自動で除外する
    .filter((item) => item.slug && item.title && item.slug !== 'slug');
}
