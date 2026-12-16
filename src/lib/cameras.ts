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
}

const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vT5uXCsQXyL_ggWEnH8xAb7E-kqs0z5WyKmqEKVkHUOXRw-d1CYeiz789rSVNYtTLnYzmvzMZ7K7c8B/pub?output=csv';

export async function getAllCameras(): Promise<CameraItem[]> {
  const response = await fetch(SHEET_CSV_URL);
  const csvText = await response.text();

  const parsed = Papa.parse<CameraItem>(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  return parsed.data.filter((item) => item.slug && item.title);
}
