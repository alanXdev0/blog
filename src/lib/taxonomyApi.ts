import { fetchStrapi, unwrapStrapi, type StrapiData } from "@/lib/strapiClient";
import { DEFAULT_POST_CATEGORIES } from "@/constants/categories";
import { mockPosts } from "@/lib/mockData";
import { useMockData } from "@/lib/apiClient";

export interface TaxonomyResponse {
  categories: { id: string; name: string }[];
  tags: { id: string; name: string; color?: string | null }[];
}

interface StrapiTagAttributes {
  name: string;
  slug: string;
  color: string;
}

export const fetchTaxonomy = async (): Promise<TaxonomyResponse> => {
  if (useMockData) {
    const categories = DEFAULT_POST_CATEGORIES.map((name) => ({ id: name.toLowerCase(), name }));
    const tagMap = new Map<string, { id: string; name: string; color?: string | null }>();
    mockPosts.forEach((post) => {
      post.tags.forEach((tag) => {
        tagMap.set(tag.id, { id: tag.id, name: tag.name, color: tag.color });
      });
    });
    return { categories, tags: Array.from(tagMap.values()) };
  }

  // Categories are now just text fields in Posts, so we either fetch all posts to get unique categories,
  // or just return the default list if we assume it matches.
  // Let's return the DEFAULT_POST_CATEGORIES for now as querying all posts just for simple categories is expensive 
  // without a dedicated content type. If dynamic categories are needed, we should create a 'Category' content type in Strapi.
  const categories = DEFAULT_POST_CATEGORIES.map((name) => ({ id: name.toLowerCase(), name }));

  const response = await fetchStrapi<StrapiData<StrapiTagAttributes>[]>("tags", {
    sort: "name:asc",
    pagination: { pageSize: 100 }
  });

  const strapiTags = unwrapStrapi(response.data) as (StrapiTagAttributes & { id: number })[];

  const tags = strapiTags.map(tag => ({
    id: tag.slug || String(tag.id),
    name: tag.name,
    color: tag.color
  }));

  return {
    categories,
    tags,
  };
};

