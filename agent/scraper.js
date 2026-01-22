/**
 * TechCrunch AI News Scraper
 * Fetches articles from TechCrunch's AI category via RSS feed
 */

import { config } from './config.js';
import { mockArticles } from './mockData.js';

/**
 * Parse RSS XML feed into article objects
 */
function parseRSSFeed(xmlText) {
  const articles = [];

  // Extract all <item> elements from RSS
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;

  while ((match = itemRegex.exec(xmlText)) !== null) {
    const itemContent = match[1];

    // Extract fields from each item
    const title = extractTag(itemContent, 'title');
    const link = extractTag(itemContent, 'link');
    const pubDate = extractTag(itemContent, 'pubDate');
    const description = extractTag(itemContent, 'description');
    const creator = extractTag(itemContent, 'dc:creator') || extractTag(itemContent, 'creator');
    const contentEncoded = extractTag(itemContent, 'content:encoded');

    // Extract categories/tags
    const categories = [];
    const categoryRegex = /<category[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/category>/g;
    let catMatch;
    while ((catMatch = categoryRegex.exec(itemContent)) !== null) {
      categories.push(cleanText(catMatch[1]));
    }

    if (title && link) {
      articles.push({
        title: cleanText(title),
        url: cleanText(link),
        publishedAt: pubDate ? new Date(pubDate) : new Date(),
        author: cleanText(creator) || 'TechCrunch',
        summary: cleanText(stripHtml(description || '')),
        content: cleanText(stripHtml(contentEncoded || description || '')),
        categories: categories.filter(c => c.length > 0),
        source: 'TechCrunch',
      });
    }
  }

  return articles;
}

/**
 * Extract content from an XML tag
 */
function extractTag(content, tagName) {
  // Handle CDATA wrapped content
  const cdataRegex = new RegExp(`<${tagName}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tagName}>`, 'i');
  const match = content.match(cdataRegex);
  return match ? match[1] : null;
}

/**
 * Clean text by removing CDATA markers and trimming
 */
function cleanText(text) {
  if (!text) return '';
  return text
    .replace(/<!\[CDATA\[/g, '')
    .replace(/\]\]>/g, '')
    .trim();
}

/**
 * Strip HTML tags from content
 */
function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Filter articles by age (only keep recent ones)
 */
function filterByAge(articles, maxAgeHours) {
  const cutoff = new Date();
  cutoff.setHours(cutoff.getHours() - maxAgeHours);

  return articles.filter(article => {
    return article.publishedAt >= cutoff;
  });
}

/**
 * Filter articles to only include AI-related content
 */
function filterAIArticles(articles) {
  const aiKeywords = [
    'artificial intelligence', 'ai', 'machine learning', 'ml',
    'deep learning', 'neural network', 'llm', 'large language model',
    'gpt', 'chatgpt', 'claude', 'gemini', 'openai', 'anthropic',
    'generative ai', 'gen ai', 'automation', 'robotics',
    'computer vision', 'nlp', 'natural language',
  ];

  return articles.filter(article => {
    const searchText = (
      article.title + ' ' +
      article.summary + ' ' +
      article.categories.join(' ')
    ).toLowerCase();

    return aiKeywords.some(keyword => searchText.includes(keyword));
  });
}

/**
 * Fetch and parse TechCrunch AI articles
 */
export async function fetchTechCrunchArticles(options = {}) {
  const {
    maxArticles = config.scraper.maxArticles,
    maxAgeHours = config.scraper.maxAgeHours,
    filterAI = true,
    useMock = process.env.USE_MOCK === 'true',
  } = options;

  // Use mock data if requested or if network fails
  if (useMock) {
    console.log('📦 Using mock data for demo...');
    let articles = [...mockArticles];
    articles = articles.slice(0, maxArticles);
    console.log(`✅ Returning ${articles.length} mock articles`);
    return articles;
  }

  console.log('🔍 Fetching TechCrunch AI feed...');

  try {
    const response = await fetch(config.scraper.feedUrl, {
      headers: {
        'User-Agent': 'CRE-AI-Studio-Blog-Agent/1.0',
        'Accept': 'application/rss+xml, application/xml, text/xml',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const xmlText = await response.text();
    let articles = parseRSSFeed(xmlText);

    console.log(`📰 Found ${articles.length} articles in feed`);

    // Filter by age
    articles = filterByAge(articles, maxAgeHours);
    console.log(`⏰ ${articles.length} articles within last ${maxAgeHours} hours`);

    // Filter for AI content (in case feed includes non-AI)
    if (filterAI) {
      articles = filterAIArticles(articles);
      console.log(`🤖 ${articles.length} AI-related articles`);
    }

    // Sort by date (newest first) and limit
    articles.sort((a, b) => b.publishedAt - a.publishedAt);
    articles = articles.slice(0, maxArticles);

    console.log(`✅ Returning ${articles.length} articles for processing`);

    return articles;

  } catch (error) {
    console.error('❌ Error fetching TechCrunch feed:', error.message);

    // Fallback to mock data if network fails
    if (process.env.FALLBACK_TO_MOCK !== 'false') {
      console.log('📦 Falling back to mock data...');
      let articles = [...mockArticles];
      articles = articles.slice(0, maxArticles);
      return articles;
    }

    throw error;
  }
}

/**
 * Fetch full article content from URL (for more detailed analysis)
 */
export async function fetchFullArticle(url) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'CRE-AI-Studio-Blog-Agent/1.0',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();

    // Extract article content from TechCrunch page structure
    // Look for the article body
    const articleMatch = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
    if (articleMatch) {
      return stripHtml(articleMatch[1]);
    }

    // Fallback: look for content div
    const contentMatch = html.match(/class="article-content"[^>]*>([\s\S]*?)<\/div>/i);
    if (contentMatch) {
      return stripHtml(contentMatch[1]);
    }

    return null;
  } catch (error) {
    console.warn(`⚠️ Could not fetch full article: ${error.message}`);
    return null;
  }
}

/**
 * Get a summary of today's AI news
 */
export async function getTodaysAINews() {
  const articles = await fetchTechCrunchArticles({
    maxAgeHours: 24,
    maxArticles: 10,
  });

  return {
    fetchedAt: new Date(),
    count: articles.length,
    articles: articles.map(a => ({
      title: a.title,
      url: a.url,
      author: a.author,
      publishedAt: a.publishedAt,
      summary: a.summary.substring(0, 300) + (a.summary.length > 300 ? '...' : ''),
      categories: a.categories,
    })),
  };
}

export default {
  fetchTechCrunchArticles,
  fetchFullArticle,
  getTodaysAINews,
};
