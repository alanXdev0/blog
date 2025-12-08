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

  try {
    // Fetch from dedicated 'categories' collection
    const categoriesResponse = await fetchStrapi<StrapiData<{ name: string; slug: string }>[]>("categories", {
      sort: "name:asc",
      pagination: { pageSize: 100 }
    });

    const strapiCategories = unwrapStrapi(categoriesResponse.data) as { name: string; slug: string; id: number }[];

    const categories = strapiCategories.length > 0
      ? strapiCategories.map((cat) => ({ id: cat.name, name: cat.name })) // using name as ID for now to match existing frontend logic
      : DEFAULT_POST_CATEGORIES.map((name) => ({ id: name, name }));

    const tagsResponse = await fetchStrapi<StrapiData<StrapiTagAttributes>[]>("tags", {
      sort: "name:asc",
      pagination: { pageSize: 100 }
    });

    const strapiTags = unwrapStrapi(tagsResponse.data) as (StrapiTagAttributes & { id: number })[];

    const tags = strapiTags.map(tag => ({
      id: tag.slug || String(tag.id),
      name: tag.name,
      color: tag.color
    }));

    return {
      categories,
      tags,
    };
  } catch (error) {
    console.error("Failed to fetch taxonomy:", error);
    return {
      categories: DEFAULT_POST_CATEGORIES.map((name) => ({ id: name, name })),
      tags: [],
    };
  }
};

