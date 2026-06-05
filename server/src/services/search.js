import { env } from "../config/env.js";

/**
 * Search the web for real-time information.
 * Uses Google Custom Search API if configured, otherwise returns empty.
 */
export async function searchWeb(query) {
  // Try Google Custom Search first
  if (env.searchApiKey && env.searchEngineId) {
    return searchGoogle(query);
  }

  // Fallback: use a public search API (DuckDuckGo doesn't need API key)
  return searchDuckDuckGo(query);
}

async function searchGoogle(query) {
  const url = new URL("https://www.googleapis.com/customsearch/v1");
  url.searchParams.set("key", env.searchApiKey);
  url.searchParams.set("cx", env.searchEngineId);
  url.searchParams.set("q", query);
  url.searchParams.set("num", "5");

  const response = await fetch(url.toString());
  if (!response.ok) throw new Error(`Google Search API: ${response.status}`);

  const data = await response.json();
  return (data.items || []).map((item) => ({
    title: item.title,
    snippet: item.snippet,
    url: item.link,
    source: new URL(item.link).hostname
  }));
}

async function searchDuckDuckGo(query) {
  try {
    const url = new URL("https://api.duckduckgo.com/");
    url.searchParams.set("q", query);
    url.searchParams.set("format", "json");
    url.searchParams.set("no_html", "1");
    url.searchParams.set("skip_disambig", "1");

    const response = await fetch(url.toString());
    if (!response.ok) return [];

    const data = await response.json();
    const results = [];

    // Abstract
    if (data.AbstractText) {
      results.push({
        title: data.Heading || "Summary",
        snippet: data.AbstractText,
        url: data.AbstractURL || "",
        source: "DuckDuckGo"
      });
    }

    // Related topics
    if (data.RelatedTopics) {
      for (const topic of data.RelatedTopics.slice(0, 5)) {
        if (topic.Text) {
          results.push({
            title: topic.FirstURL || "Related",
            snippet: topic.Text,
            url: topic.FirstURL || "",
            source: "DuckDuckGo"
          });
        }
      }
    }

    return results;
  } catch {
    return [];
  }
}

/**
 * Calculate a confidence score for the answer based on web results
 */
export function calculateConfidence(webResults) {
  if (!webResults || webResults.length === 0) {
    return {
      score: 0,
      label: "No verification",
      color: "#aaa69b"
    };
  }

  const score = Math.min(95, 40 + webResults.length * 12);
  if (score >= 80) {
    return {
      score,
      label: "High confidence",
      color: "#6ee7b7"
    };
  } else if (score >= 50) {
    return {
      score,
      label: "Medium confidence",
      color: "#f5d76e"
    };
  }
  return {
    score,
    label: "Low confidence",
    color: "#ff8a65"
  };
}
