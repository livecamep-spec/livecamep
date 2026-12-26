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


export const GENRE_LABELS: Record<string, string> = {
  ski: 'スキー・雪山',
  fishing_sea: '海・釣り場',
  camp: 'キャンプ・自然',
  train: '鉄道',
  scenic: '絶景・観光',
};

export const PREF_SLUGS: Record<string, string> = {
  '北海道': 'hokkaido', '青森県': 'aomori', '岩手県': 'iwate', '宮城県': 'miyagi',
  '秋田県': 'akita', '山形県': 'yamagata', '福島県': 'fukushima', '茨城県': 'ibaraki',
  '栃木県': 'tochigi', '群馬県': 'gunma', '埼玉県': 'saitama', '千葉県': 'chiba',
  '東京都': 'tokyo', '神奈川県': 'kanagawa', '新潟県': 'niigata', '富山県': 'toyama',
  '石川県': 'ishikawa', '福井県': 'fukui', '山梨県': 'yamanashi', '長野県': 'nagano',
  '岐阜県': 'gifu', '静岡県': 'shizuoka', '愛知県': 'aichi', '三重県': 'mie',
  '滋賀県': 'shiga', '京都府': 'kyoto', '大阪府': 'osaka', '兵庫県': 'hyogo',
  '奈良県': 'nara', '和歌山県': 'wakayama', '鳥取県': 'tottori', '島根県': 'shimane',
  '岡山県': 'okayama', '広島県': 'hiroshima', '山口県': 'yamaguchi', '徳島県': 'tokushima',
  '香川県': 'kagawa', '愛媛県': 'ehime', '高知県': 'kochi', '福岡県': 'fukuoka',
  '佐賀県': 'saga', '長崎県': 'nagasaki', '熊本県': 'kumamoto', '大分県': 'oita',
  '宮崎県': 'miyazaki', '鹿児島県': 'kagoshima', '沖縄県': 'okinawa',
};

export function getPrefSlug(prefName: string): string {
  return PREF_SLUGS[prefName] || encodeURIComponent(prefName);
}
