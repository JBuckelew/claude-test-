/**
 * Blog Post Generator for CRE AI Studio
 * Uses Claude API to transform AI news into engaging blog posts
 */

import { config } from './config.js';
import fs from 'fs/promises';
import path from 'path';

/**
 * Build the system prompt with CRE AI Studio persona
 */
function buildSystemPrompt() {
  const { persona } = config;

  return `You are a blog writer for ${persona.name}, creating content for commercial real estate professionals interested in AI and technology.

## Your Voice
${persona.voiceGuide}

## Your Audience
${persona.audience.segments.map(s => `- ${s}`).join('\n')}

## CRE Context
${persona.creContext}

## Writing Guidelines
- Target approximately ${persona.structure.targetWordCount} words
- Use short paragraphs (2-3 sentences max)
- Include relevant subheadings for scannability
- Be specific with examples and implications
- Avoid jargon without explanation
- Always connect AI developments to real estate applications`;
}

/**
 * Build the prompt for generating a blog post from an article
 */
function buildBlogPrompt(article) {
  const { structure } = config.persona;

  const sections = [];

  if (structure.includeTldr) {
    sections.push('**TL;DR** - A 2-3 sentence executive summary');
  }

  if (structure.includeHook) {
    sections.push('**Opening Hook** - An engaging first paragraph that draws readers in');
  }

  sections.push('**Main Content** - The core news explained clearly');

  if (structure.includeCreAngle) {
    sections.push('**CRE Angle** - A section titled "What This Means for Commercial Real Estate" with specific applications');
  }

  if (structure.includeTakeaways) {
    sections.push('**Key Takeaways** - 3-4 bullet points of actionable insights');
  }

  if (structure.includeCallToAction) {
    sections.push('**Closing** - A thought-provoking question or call to action');
  }

  return `Write a blog post based on this AI news article:

**Title:** ${article.title}
**Source:** ${article.source}
**Author:** ${article.author}
**Published:** ${article.publishedAt}
**URL:** ${article.url}

**Summary:**
${article.summary}

**Full Content:**
${article.content || article.summary}

---

Create an engaging blog post with these sections:
${sections.map((s, i) => `${i + 1}. ${s}`).join('\n')}

Format the output as clean Markdown with:
- A compelling title (can be different from the original)
- Clear section headers using ##
- Bullet points where appropriate
- Bold text for emphasis on key points

Remember: Make it conversational, accessible, and always tie back to commercial real estate implications.`;
}

/**
 * Generate a blog post using Claude API
 */
export async function generateBlogPost(article, apiKey) {
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY is required for blog generation');
  }

  console.log(`\n📝 Generating blog post for: "${article.title}"`);

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: config.claude.model,
      max_tokens: config.claude.maxTokens,
      system: buildSystemPrompt(),
      messages: [
        {
          role: 'user',
          content: buildBlogPrompt(article),
        },
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Claude API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  const blogContent = data.content[0].text;

  return {
    sourceArticle: {
      title: article.title,
      url: article.url,
      author: article.author,
      publishedAt: article.publishedAt,
    },
    generatedAt: new Date(),
    content: blogContent,
    wordCount: blogContent.split(/\s+/).length,
  };
}

/**
 * Create a slug from a title for filenames
 */
function createSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .substring(0, 60)
    .replace(/-$/, '');
}

/**
 * Format date for filename
 */
function formatDate(date) {
  return date.toISOString().split('T')[0];
}

/**
 * Save blog post to markdown file
 */
export async function saveBlogPost(blogPost) {
  const { output } = config;

  // Ensure output directory exists
  await fs.mkdir(output.directory, { recursive: true });

  // Generate filename
  const date = formatDate(blogPost.generatedAt);
  const slug = createSlug(blogPost.sourceArticle.title);
  const filename = output.fileNaming === 'date'
    ? `${date}-${slug}.md`
    : `${slug}.md`;

  const filepath = path.join(output.directory, filename);

  // Build the complete markdown file with frontmatter
  const frontmatter = `---
title: "${blogPost.sourceArticle.title.replace(/"/g, '\\"')}"
source_url: "${blogPost.sourceArticle.url}"
source_author: "${blogPost.sourceArticle.author}"
source_date: "${blogPost.sourceArticle.publishedAt}"
generated_at: "${blogPost.generatedAt.toISOString()}"
word_count: ${blogPost.wordCount}
tags: [ai, commercial-real-estate, technology]
---

`;

  const fullContent = frontmatter + blogPost.content + `

---

*Originally reported by ${blogPost.sourceArticle.author} on [TechCrunch](${blogPost.sourceArticle.url})*
`;

  await fs.writeFile(filepath, fullContent, 'utf-8');

  console.log(`💾 Saved: ${filepath}`);

  return {
    filepath,
    filename,
  };
}

/**
 * Generate and save a blog post for an article
 */
export async function processArticle(article, apiKey) {
  try {
    const blogPost = await generateBlogPost(article, apiKey);
    const { filepath, filename } = await saveBlogPost(blogPost);

    return {
      success: true,
      article: article.title,
      filepath,
      filename,
      wordCount: blogPost.wordCount,
    };
  } catch (error) {
    console.error(`❌ Failed to process "${article.title}": ${error.message}`);
    return {
      success: false,
      article: article.title,
      error: error.message,
    };
  }
}

/**
 * Generate a daily digest combining multiple articles
 */
export async function generateDailyDigest(articles, apiKey) {
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY is required for digest generation');
  }

  console.log(`\n📰 Generating daily digest for ${articles.length} articles...`);

  const articleSummaries = articles.map((a, i) => `
### ${i + 1}. ${a.title}
- **Source:** [TechCrunch](${a.url})
- **Summary:** ${a.summary}
`).join('\n');

  const prompt = `Create a daily AI news digest for CRE AI Studio readers. Cover these ${articles.length} stories:

${articleSummaries}

Write a cohesive digest that:
1. Opens with a brief overview of today's key themes
2. Covers each story with CRE-relevant insights
3. Identifies common threads or trends
4. Ends with "What to Watch" - 2-3 implications for CRE professionals

Format as clean Markdown with clear sections. Keep the total around 800-1000 words.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: config.claude.model,
      max_tokens: 3000,
      system: buildSystemPrompt(),
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Claude API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return data.content[0].text;
}

export default {
  generateBlogPost,
  saveBlogPost,
  processArticle,
  generateDailyDigest,
};
