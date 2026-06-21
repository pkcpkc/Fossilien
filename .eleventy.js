import fs from "node:fs";
import path from "node:path";

const imageExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);

function fossilSlug(inputPath) {
  return path.basename(inputPath, path.extname(inputPath));
}

function fossilImages(inputPath) {
  const directory = path.dirname(inputPath);
  const slug = fossilSlug(inputPath).toLowerCase();

  return fs
    .readdirSync(directory)
    .filter((file) => {
      const ext = path.extname(file).toLowerCase();
      const stem = path.basename(file, ext).toLowerCase();
      return imageExtensions.has(ext) && stem.startsWith(slug);
    })
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((file) => `${directory}/${file}`);
}

function decodeEntities(text) {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function titleFromHtml(html, fallbackPath = "") {
  const match = html.match(/<h1[^>]*>(.*?)<\/h1>/i);
  if (!match) {
    return fossilSlug(fallbackPath)
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  return decodeEntities(match[1].replace(/<[^>]+>/g, "").trim());
}

function titleFromMarkdown(inputPath) {
  const markdown = fs.readFileSync(inputPath, "utf8");
  const heading = markdown.match(/^#\s+(.+)$/m);
  if (!heading) {
    return fossilSlug(inputPath)
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  return heading[1].replace(/\*|_/g, "").trim();
}

function cardTitle(title) {
  return title
    .replace(/\s*[\[(][^\])]*[\])]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function relativeUrl(url) {
  if (!url || url.startsWith("./") || url.startsWith("../") || /^[a-z]+:/i.test(url)) {
    return url;
  }

  return `./${url.replace(/^\/+/, "")}`;
}

export default function (eleventyConfig) {
  eleventyConfig.addGlobalData("permalink", false);

  eleventyConfig.addPassthroughCopy({ "assets": "assets" });
  eleventyConfig.addPassthroughCopy({
    "fossilien/**/*.{jpg,jpeg,png,webp,gif,avif}": "fossilien"
  });

  eleventyConfig.addFilter("fossilImages", fossilImages);
  eleventyConfig.addFilter("fossilTitle", titleFromHtml);
  eleventyConfig.addFilter("cardTitle", cardTitle);
  eleventyConfig.addFilter("relativeUrl", relativeUrl);

  eleventyConfig.addCollection("fossils", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("fossilien/*.md")
      .sort((a, b) => {
        const titleA = titleFromMarkdown(a.inputPath);
        const titleB = titleFromMarkdown(b.inputPath);
        return titleA.localeCompare(titleB, "de");
      });
  });

  return {
    dir: {
      input: ".",
      output: "dist"
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk"
  };
}
