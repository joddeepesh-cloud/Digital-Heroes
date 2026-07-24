import * as cheerio from 'cheerio';

export interface AuditMetrics {
  title: string;
  description: string;
  h1Count: number;
  missingAltCount: number;
  wordCount: number;
}

export function parseHtml(html: string): AuditMetrics {
  const $ = cheerio.load(html);

  // 1. Page title
  let title = $('title').first().text().trim();
  if (!title) {
    title = $('meta[property="og:title"]').attr('content')?.trim() || '';
  }

  // 2. Meta description
  let description = $('meta[name="description"]').attr('content')?.trim() || '';
  if (!description) {
    description = $('meta[property="og:description"]').attr('content')?.trim() || '';
  }

  // 3. Number of H1 tags
  const h1Count = $('h1').length;

  // 4. Number of images missing alt text
  // An image is missing alt text if it has no alt attribute OR if the alt attribute is empty/just spaces
  const images = $('img');
  let missingAltCount = 0;
  images.each((_, element) => {
    const alt = $(element).attr('alt');
    if (alt === undefined || alt.trim() === '') {
      missingAltCount++;
    }
  });

  // 5. Approximate visible word count
  // Remove non-visible content sections
  const root = $('body').length > 0 ? $('body').clone() : $('html').clone();
  root.find('script, style, noscript, svg, iframe, header, footer, nav, head').remove();
  
  const textContent = root.text() || '';
  const wordCount = calculateWordCount(textContent);

  return {
    title,
    description,
    h1Count,
    missingAltCount,
    wordCount,
  };
}

function calculateWordCount(text: string): number {
  const cleanText = text
    .replace(/\s+/g, ' ')
    .trim();
  
  if (!cleanText) {
    return 0;
  }

  const words = cleanText.split(' ');
  return words.filter(word => word.length > 0).length;
}
