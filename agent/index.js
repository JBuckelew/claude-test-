#!/usr/bin/env node

/**
 * TechCrunch AI Blog Agent
 *
 * Scrapes TechCrunch for AI news and generates blog posts
 * tailored for CRE AI Studio audience.
 *
 * Usage:
 *   node agent/index.js                    # Process all articles individually
 *   node agent/index.js --digest           # Create a daily digest
 *   node agent/index.js --preview          # Preview articles without generating
 *   node agent/index.js --article <url>    # Process a specific article
 */

import { fetchTechCrunchArticles, fetchFullArticle } from './scraper.js';
import { processArticle, generateDailyDigest, saveBlogPost } from './blogGenerator.js';
import { config } from './config.js';
import fs from 'fs/promises';
import path from 'path';

// ANSI colors for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(color, ...args) {
  console.log(colors[color] || '', ...args, colors.reset);
}

/**
 * Display banner
 */
function showBanner() {
  console.log(`
${colors.cyan}╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   ${colors.bright}TechCrunch AI → CRE AI Studio Blog Agent${colors.cyan}          ║
║                                                       ║
║   Scrape AI news • Generate CRE-focused blogs         ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝${colors.reset}
`);
}

/**
 * Parse command line arguments
 */
function parseArgs(args) {
  return {
    digest: args.includes('--digest'),
    preview: args.includes('--preview'),
    help: args.includes('--help') || args.includes('-h'),
    article: args.includes('--article') ? args[args.indexOf('--article') + 1] : null,
    maxArticles: args.includes('--max') ? parseInt(args[args.indexOf('--max') + 1]) : config.scraper.maxArticles,
  };
}

/**
 * Show help message
 */
function showHelp() {
  console.log(`
${colors.bright}Usage:${colors.reset}
  node agent/index.js [options]

${colors.bright}Options:${colors.reset}
  --preview          Preview articles without generating blog posts
  --digest           Create a single daily digest instead of individual posts
  --article <url>    Process a specific TechCrunch article URL
  --max <n>          Maximum number of articles to process (default: ${config.scraper.maxArticles})
  --help, -h         Show this help message

${colors.bright}Environment Variables:${colors.reset}
  ANTHROPIC_API_KEY  Required for blog generation (not needed for --preview)

${colors.bright}Examples:${colors.reset}
  # Preview today's AI news
  node agent/index.js --preview

  # Generate individual blog posts for each article
  ANTHROPIC_API_KEY=sk-... node agent/index.js

  # Generate a daily digest
  ANTHROPIC_API_KEY=sk-... node agent/index.js --digest

  # Process specific article
  ANTHROPIC_API_KEY=sk-... node agent/index.js --article https://techcrunch.com/...

${colors.bright}Output:${colors.reset}
  Blog posts are saved to: ${config.output.directory}/
`);
}

/**
 * Preview mode - just show what articles are available
 */
async function runPreview(maxArticles) {
  log('cyan', '\n📡 Fetching TechCrunch AI news...\n');

  const articles = await fetchTechCrunchArticles({ maxArticles });

  if (articles.length === 0) {
    log('yellow', '⚠️  No AI articles found in the last 24 hours');
    return;
  }

  log('green', `✅ Found ${articles.length} AI articles:\n`);

  articles.forEach((article, i) => {
    const age = Math.round((Date.now() - article.publishedAt.getTime()) / (1000 * 60 * 60));
    console.log(`${colors.bright}${i + 1}. ${article.title}${colors.reset}`);
    console.log(`   ${colors.blue}By: ${article.author} • ${age}h ago${colors.reset}`);
    console.log(`   ${colors.cyan}${article.url}${colors.reset}`);
    console.log(`   ${article.summary.substring(0, 150)}...`);
    if (article.categories.length > 0) {
      console.log(`   ${colors.magenta}Tags: ${article.categories.slice(0, 5).join(', ')}${colors.reset}`);
    }
    console.log();
  });

  log('cyan', `\n💡 Run without --preview to generate blog posts`);
  log('cyan', `   Run with --digest to create a combined daily digest`);
}

/**
 * Process individual articles into separate blog posts
 */
async function runIndividual(apiKey, maxArticles) {
  log('cyan', '\n📡 Fetching TechCrunch AI news...\n');

  const articles = await fetchTechCrunchArticles({ maxArticles });

  if (articles.length === 0) {
    log('yellow', '⚠️  No AI articles found in the last 24 hours');
    return { processed: 0, succeeded: 0, failed: 0 };
  }

  log('green', `✅ Found ${articles.length} articles to process\n`);

  const results = [];

  for (const article of articles) {
    // Try to fetch full article content for better generation
    const fullContent = await fetchFullArticle(article.url);
    if (fullContent) {
      article.content = fullContent;
    }

    const result = await processArticle(article, apiKey);
    results.push(result);

    // Small delay to be nice to the API
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Summary
  const succeeded = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;

  console.log('\n' + '═'.repeat(50));
  log('bright', '\n📊 Processing Complete!\n');
  log('green', `   ✅ Succeeded: ${succeeded}`);
  if (failed > 0) {
    log('yellow', `   ❌ Failed: ${failed}`);
  }
  log('cyan', `   📁 Output: ${config.output.directory}/\n`);

  return { processed: articles.length, succeeded, failed };
}

/**
 * Generate a daily digest combining all articles
 */
async function runDigest(apiKey, maxArticles) {
  log('cyan', '\n📡 Fetching TechCrunch AI news for digest...\n');

  const articles = await fetchTechCrunchArticles({ maxArticles });

  if (articles.length === 0) {
    log('yellow', '⚠️  No AI articles found in the last 24 hours');
    return null;
  }

  log('green', `✅ Found ${articles.length} articles for digest\n`);

  // Generate digest
  const digestContent = await generateDailyDigest(articles, apiKey);

  // Save digest
  const date = new Date().toISOString().split('T')[0];
  const filename = `${date}-ai-digest.md`;
  const filepath = path.join(config.output.directory, filename);

  await fs.mkdir(config.output.directory, { recursive: true });

  const frontmatter = `---
title: "AI News Digest - ${date}"
type: digest
article_count: ${articles.length}
generated_at: "${new Date().toISOString()}"
sources: ${JSON.stringify(articles.map(a => a.url))}
tags: [ai, digest, commercial-real-estate]
---

`;

  await fs.writeFile(filepath, frontmatter + digestContent, 'utf-8');

  log('green', `\n✅ Daily digest saved: ${filepath}`);
  log('cyan', `   📰 Articles covered: ${articles.length}`);
  log('cyan', `   📝 Word count: ~${digestContent.split(/\s+/).length}`);

  return filepath;
}

/**
 * Process a specific article by URL
 */
async function runSingleArticle(apiKey, url) {
  log('cyan', `\n📡 Fetching article: ${url}\n`);

  // Fetch the article
  const fullContent = await fetchFullArticle(url);

  // Create article object
  const article = {
    title: url.split('/').pop().replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    url,
    author: 'TechCrunch',
    publishedAt: new Date(),
    summary: fullContent ? fullContent.substring(0, 500) : '',
    content: fullContent || '',
    categories: ['AI'],
    source: 'TechCrunch',
  };

  const result = await processArticle(article, apiKey);

  if (result.success) {
    log('green', `\n✅ Blog post generated: ${result.filepath}`);
  } else {
    log('yellow', `\n❌ Failed: ${result.error}`);
  }

  return result;
}

/**
 * Main entry point
 */
async function main() {
  showBanner();

  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    showHelp();
    process.exit(0);
  }

  // Check for API key (not needed for preview)
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!args.preview && !apiKey) {
    log('yellow', '⚠️  ANTHROPIC_API_KEY environment variable is required for blog generation.');
    log('cyan', '   Run with --preview to see available articles without generating.');
    log('cyan', '   Or set: export ANTHROPIC_API_KEY=sk-ant-...\n');
    process.exit(1);
  }

  try {
    if (args.preview) {
      await runPreview(args.maxArticles);
    } else if (args.article) {
      await runSingleArticle(apiKey, args.article);
    } else if (args.digest) {
      await runDigest(apiKey, args.maxArticles);
    } else {
      await runIndividual(apiKey, args.maxArticles);
    }
  } catch (error) {
    log('yellow', `\n❌ Error: ${error.message}`);
    if (process.env.DEBUG) {
      console.error(error);
    }
    process.exit(1);
  }
}

// Run the agent
main();
