import { fetchStrapi, unwrapStrapi, resolveAssetUrl, type StrapiData } from "@/lib/strapiClient";
import type { Post, PostCategory, PostTag } from "@/types/content";
import { useMockData } from "@/lib/apiClient"; // We might want to move this flag or remove it later
import { mockPosts } from "@/lib/mockData";

export interface PostFilterOptions {
  category?: PostCategory;
  featured?: boolean;
  search?: string;
}

// Strapi Types
interface StrapiPostAttributes {
  title: string;
  slug: string;
  excerpt: string;
  content: string | any[];
  category: {
    data: {
      attributes: {
        name: string;
        slug: string;
      }
    } | null;
  } | { name: string; slug: string; } | null; // Handle v4 nested or v5 flat
  heroImage: {
    data: {
      attributes: {
        url: string;
      };
    } | null;
  };
  featured: boolean;
  publishedAt: string;
  tags: {
    data: {
      id: number;
      attributes: {
        name: string;
        slug: string;
        color: string;
      };
    }[];
  } | { id: number; name: string; slug: string; color: string; }[]; // Handle v4 nested or v5 flat
}

const computeReadingTime = (markdown: string) => {
  const words = markdown.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
};

const blocksToMarkdown = (blocks: any[]): string => {
  if (!Array.isArray(blocks)) return blocks || "";

  return blocks.map(block => {
    if (!block || !block.type) return "";

    const childrenText = (block.children || []).map((child: any) => {
      if (child.type === 'text') {
        let text = child.text;
        if (child.bold) text = `**${text}**`;
        if (child.italic) text = `_${text}_`;
        if (child.underline) text = `<u>${text}</u>`; // Markdown doesn't support underline natively everywhere
        if (child.strikethrough) text = `~~${text}~~`;
        if (child.code) text = `\`${text}\``;
        if (child.link) text = `[${text}](${child.link})`;
        return text;
      }
      return "";
    }).join("");

    switch (block.type) {
      case 'heading':
        return `${'#'.repeat(block.level || 1)} ${childrenText}\n\n`;
      case 'paragraph':
        return `${childrenText}\n\n`;
      case 'list':
        const format = block.format === 'ordered' ? (idx: number) => `${idx + 1}.` : () => '-';
        return (block.children || []).map((item: any, idx: number) => {
          const itemText = (item.children || []).map((c: any) => c.text).join("");
          return `${format(idx)} ${itemText}`;
        }).join("\n") + "\n\n";
      case 'image':
        return `![${block.image.alternativeText || ''}](${block.image.url})\n\n`;
      case 'code':
        return `\`\`\`\n${childrenText}\n\`\`\`\n\n`;
      case 'quote':
        return `> ${childrenText}\n\n`;
      default:
        return childrenText + "\n\n";
    }
  }).join("");
};

const mapStrapiPost = (data: StrapiPostAttributes & { id: number }): Post => {
  const post = data;

  const heroImageUrl = (post.heroImage as any)?.data?.attributes?.url || (post.heroImage as any)?.url || ""; // Handle v4 attributes or v5 flat

  const contentMarkdown = typeof post.content === 'string'
    ? post.content
    : blocksToMarkdown(post.content as unknown as any[]);

  const readingTime = computeReadingTime(contentMarkdown || "");

  // Check if tags is flattened (v5) or nested (v4)
  const tagsData = Array.isArray(post.tags) ? post.tags : post.tags?.data || [];

  const tags: PostTag[] = tagsData.map((t: any) => {
    const attr = t.attributes || t;
    return {
      id: String(attr.slug || attr.id),
      name: attr.name,
      color: attr.color,
    };
  });

  return {
    id: String(post.id),
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: contentMarkdown,
    category: (post.category as any)?.data?.attributes?.name ?? (post.category as any)?.name ?? "Uncategorized", // Extract name from relation
    tags: tags,
    heroImage: resolveAssetUrl(heroImageUrl),
    featured: post.featured,
    publishedAt: post.publishedAt,
    isPublished: !!post.publishedAt, // Strapi draft/publish system
    meta: {
      readingTime,
    },
    readingTime,
  }
}

const applyClientFilters = (posts: Post[], filters?: PostFilterOptions) => {
  if (!filters) {
    return posts;
  }
  let filtered = posts;
  if (filters.category) {
    filtered = filtered.filter((post) => post.category === filters.category);
  }
  if (typeof filters.featured === "boolean") {
    filtered = filtered.filter((post) => post.featured === filters.featured);
  }
  if (filters.search) {
    const query = filters.search.toLowerCase();
    filtered = filtered.filter((post) => post.title.toLowerCase().includes(query));
  }
  return filtered;
};

export const fetchPosts = async (filters?: PostFilterOptions) => {
  if (useMockData) {
    let posts = [...mockPosts];
    // mock data heroImages are already full URLs or need resolving? 
    // looking at mockData it has external URLs, but resolveAssetUrl handles valid URLs too.
    posts = posts.map((post) => ({ ...post, heroImage: resolveAssetUrl(post.heroImage) }));
    return applyClientFilters(posts, filters);
  }

  // Build filters for Strapi
  const strapiFilters: any = {};
  if (filters?.featured !== undefined) {
    strapiFilters.featured = { $eq: filters.featured };
  }
  // Note: Searching and Category filtering can be done server-side if we mapped exact fields
  // For 'search', simple '$contains' on title might work.
  // For now, sticking to fetching all (or paginated) and client-side filtering if the set is small, 
  // but better to server filter.
  // Let's do basic server filtering for 'featured'.

  const response = await fetchStrapi<StrapiData<StrapiPostAttributes>[]>("posts", {
    populate: ["tags", "heroImage", "category"], // Populate relations
    filters: strapiFilters,
    sort: "publishedAt:desc",
  });

  const posts = unwrapStrapi(response.data) as (StrapiPostAttributes & { id: number })[];
  const mapped = posts.map(mapStrapiPost);

  // Client side filtering for fuzzy search or specifics not easily mapped to top-level params without complex qs
  return applyClientFilters(mapped, filters);
};

export const fetchPost = async (idOrSlug: string) => {
  if (useMockData) {
    const post = mockPosts.find((entry) => entry.id === idOrSlug || entry.slug === idOrSlug);
    if (!post) {
      throw new Error("Post not found");
    }
    return { ...post, heroImage: resolveAssetUrl(post.heroImage) };
  }

  // Try fetching by slug first
  const response = await fetchStrapi<StrapiData<StrapiPostAttributes>[]>("posts", {
    filters: { slug: { $eq: idOrSlug } },
    populate: ["tags", "heroImage", "category"],
  });

  let data = response.data;

  // If not found, try by ID if it's numeric
  if (data.length === 0 && !isNaN(Number(idOrSlug))) {
    const byId = await fetchStrapi<StrapiData<StrapiPostAttributes>>("posts/" + idOrSlug, {
      populate: ["tags", "heroImage", "category"],
    }).catch(() => ({ data: null })); // catch 404

    if (byId.data) {
      // Single entry response
      const item = unwrapStrapi(byId.data) as (StrapiPostAttributes & { id: number });
      return mapStrapiPost(item);
    }
  }

  if (data.length === 0) {
    throw new Error("Post not found");
  }

  const item = unwrapStrapi(data[0]) as (StrapiPostAttributes & { id: number });
  return mapStrapiPost(item);
};
