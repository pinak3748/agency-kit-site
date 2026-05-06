import { describe, expect, it } from "vitest";
import {
  defaultMetadata,
  generateBlogPostMetadata,
  generateBlogPostStructuredData,
  generatePageMetadata,
  pageMetadata,
  siteConfig,
} from "./metadata";

describe("generatePageMetadata", () => {
  it("returns the home page metadata shape", () => {
    const meta = generatePageMetadata("home");
    expect(meta.title).toBe(pageMetadata.home.title);
    expect(meta.description).toBe(pageMetadata.home.description);
    expect(meta.keywords).toEqual(pageMetadata.home.keywords);
    expect(meta.alternates).toEqual(pageMetadata.home.alternates);
  });

  it("merges siteConfig and per-page openGraph", () => {
    const meta = generatePageMetadata("about");
    expect(meta.openGraph).toMatchObject({
      siteName: siteConfig.openGraph.siteName,
      title: pageMetadata.about.openGraph.title,
      url: pageMetadata.about.openGraph.url,
    });
  });

  it("preserves siteConfig.robots and verification", () => {
    const meta = generatePageMetadata("blog");
    expect(meta.robots).toBe(siteConfig.robots);
    expect(meta.verification).toBe(siteConfig.verification);
  });

  it("allows customMetadata to override defaults", () => {
    const meta = generatePageMetadata("home", { description: "Custom override" });
    expect(meta.description).toBe("Custom override");
  });
});

describe("defaultMetadata", () => {
  it("uses a title.template with the site name", () => {
    expect(defaultMetadata.title).toEqual({
      default: siteConfig.name,
      template: `%s - ${siteConfig.name}`,
    });
  });

  it("sets metadataBase from siteConfig.url", () => {
    expect(defaultMetadata.metadataBase?.toString()).toBe(`${siteConfig.url}/`);
  });
});

describe("generateBlogPostMetadata", () => {
  const TITLE = "My Post";
  const DESC = "Post desc";
  const PUBLISHED = "2026-01-15T00:00:00Z";
  const SLUG = "my-post";

  it("builds the canonical blog URL from the slug", () => {
    const meta = generateBlogPostMetadata(TITLE, DESC, PUBLISHED, SLUG);
    expect(meta.alternates?.canonical).toBe("https://centurionstudio.example/blog/my-post");
  });

  it("titles the post with the brand suffix", () => {
    const meta = generateBlogPostMetadata(TITLE, DESC, PUBLISHED, SLUG);
    expect(meta.title).toBe("My Post - Centurion Blog");
  });

  it("marks openGraph as article and includes publishedTime", () => {
    const meta = generateBlogPostMetadata(TITLE, DESC, PUBLISHED, SLUG);
    expect(meta.openGraph).toMatchObject({
      type: "article",
      publishedTime: PUBLISHED,
    });
  });

  it("uses the override image when provided", () => {
    const meta = generateBlogPostMetadata(
      TITLE,
      DESC,
      PUBLISHED,
      SLUG,
      "https://example.com/img.png"
    );
    const images = meta.openGraph && "images" in meta.openGraph ? meta.openGraph.images : undefined;
    const first = Array.isArray(images) ? images[0] : images;
    expect(first).toMatchObject({ url: "https://example.com/img.png" });
  });
});

describe("generateBlogPostStructuredData", () => {
  it("returns BlogPosting JSON-LD with required fields", () => {
    const data = generateBlogPostStructuredData(
      "Title",
      "Desc",
      "2026-01-15",
      "slug",
      "Author Name"
    );
    expect(data).toMatchObject({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: "Title",
      description: "Desc",
      datePublished: "2026-01-15",
      author: { "@type": "Person", name: "Author Name" },
    });
  });

  it("defaults author to the brand team name", () => {
    const data = generateBlogPostStructuredData("T", "D", "2026-01-15", "slug");
    expect(data.author.name).toBe("Centurion Team");
  });
});
