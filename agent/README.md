# TechCrunch AI Blog Agent

A Node.js agent that scrapes TechCrunch for AI news and generates blog posts tailored for the CRE AI Studio audience.

## Features

- **Daily Scraping**: Fetches AI/ML articles from TechCrunch's RSS feed
- **Smart Filtering**: Only processes articles from the last 24 hours with AI-related content
- **CRE-Focused Generation**: Creates blog posts that connect AI news to commercial real estate implications
- **Multiple Output Modes**: Individual posts, daily digests, or preview mode
- **Markdown Output**: Clean markdown files with frontmatter, ready for your blog/CMS

## Quick Start

```bash
# Preview today's AI news (no API key needed)
npm run agent:preview

# Generate individual blog posts
ANTHROPIC_API_KEY=sk-ant-... npm run agent

# Generate a daily digest
ANTHROPIC_API_KEY=sk-ant-... npm run agent:digest
```

## Usage

### Preview Mode
See what articles are available without generating anything:
```bash
npm run agent:preview
# or
node agent/index.js --preview
```

### Individual Posts
Generate a separate blog post for each article:
```bash
ANTHROPIC_API_KEY=sk-ant-... node agent/index.js
```

### Daily Digest
Combine all articles into one cohesive digest:
```bash
ANTHROPIC_API_KEY=sk-ant-... node agent/index.js --digest
```

### Process Specific Article
Generate a post from a specific TechCrunch URL:
```bash
ANTHROPIC_API_KEY=sk-ant-... node agent/index.js --article https://techcrunch.com/...
```

### Options
```
--preview          Preview articles without generating
--digest           Create a single daily digest
--article <url>    Process a specific article URL
--max <n>          Maximum articles to process (default: 10)
--help             Show help
```

## Output

Blog posts are saved to the `blogs/` directory as markdown files with frontmatter:

```markdown
---
title: "AI Revolution Hits Property Management"
source_url: "https://techcrunch.com/..."
source_author: "John Doe"
generated_at: "2024-01-15T10:30:00.000Z"
word_count: 650
tags: [ai, commercial-real-estate, technology]
---

## TL;DR
...

## What This Means for Commercial Real Estate
...
```

## Configuration

Edit `agent/config.js` to customize:

- **Scraper settings**: Feed URL, max articles, age filter
- **Voice/persona**: Writing style, tone, audience targeting
- **CRE context**: How to frame AI news for real estate
- **Blog structure**: Sections to include, target word count
- **Output**: Directory, file naming convention

## Voice Configuration

The agent uses a conversational, accessible voice that:
- Explains complex AI topics simply
- Ties news back to CRE implications
- Provides actionable takeaways
- Balances strategic insights with practical applications

## Scheduling (Cron)

To run daily at 8 AM:
```bash
# Add to crontab
0 8 * * * cd /path/to/project && ANTHROPIC_API_KEY=sk-... npm run agent:digest
```

## Files

```
agent/
├── index.js           # Main entry point & CLI
├── scraper.js         # TechCrunch RSS scraper
├── blogGenerator.js   # Claude-powered blog generation
├── config.js          # Configuration & persona settings
└── README.md          # This file

blogs/                 # Output directory (auto-created)
└── 2024-01-15-*.md   # Generated blog posts
```

## Requirements

- Node.js 18+
- Anthropic API key (for generation, not preview)
