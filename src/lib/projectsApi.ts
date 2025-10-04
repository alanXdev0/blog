import { decode } from "he";
import { wordpressFetch, resolveAssetUrl, useMockData } from "@/lib/apiClient";
import type { Project } from "@/types/content";
import { mockProjects } from "@/lib/mockData";

interface WordpressRenderableField {
  rendered?: string;
}

interface WordpressProjectResponse {
  id: number;
  slug: string;
  status?: string;
  link?: string;
  menu_order?: number;
  content?: WordpressRenderableField;
  title?: WordpressRenderableField;
  meta?: Record<string, unknown>;
  _embedded?: {
    "wp:featuredmedia"?: unknown[];
  };
}

interface WordpressMediaResponse {
  source_url?: string;
}

const stripHtml = (html?: string | null) => {
  if (!html) {
    return "";
  }
  const withoutTags = html.replace(/<[^>]*>/g, " ");
  return decode(withoutTags.replace(/\s+/g, " ").trim());
};

const parseStringArray = (value: unknown): string[] => {
  if (!value) {
    return [];
  }
  if (Array.isArray(value)) {
    return value.map((entry) => String(entry));
  }
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map((entry) => String(entry));
      }
    } catch {
      return value
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean);
    }
  }
  return [];
};

const isMedia = (value: unknown): value is WordpressMediaResponse => typeof value === "object" && value !== null;

const pickFirstMetaValue = (value: unknown): unknown => {
  if (!Array.isArray(value)) {
    return value;
  }
  const firstMeaningful = value.find((entry) => entry !== undefined && entry !== null && entry !== "");
  return firstMeaningful ?? value[0];
};

const metaValueToString = (value: unknown): string => {
  const candidate = pickFirstMetaValue(value);
  if (typeof candidate === "string") {
    return candidate;
  }
  if (typeof candidate === "number" || typeof candidate === "boolean") {
    return String(candidate);
  }
  return "";
};

const metaValueToNumber = (value: unknown): number | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  const stringValue = metaValueToString(value);
  if (!stringValue) {
    return undefined;
  }
  const parsed = Number(stringValue);
  return Number.isNaN(parsed) ? undefined : parsed;
};

const extractFeaturedImage = (embedded: WordpressProjectResponse["_embedded"]) => {
  if (!embedded || !Array.isArray(embedded["wp:featuredmedia"])) {
    return "";
  }
  const media = (embedded["wp:featuredmedia"] as unknown[]).find(isMedia) as WordpressMediaResponse | undefined;
  return resolveAssetUrl(media?.source_url ?? "");
};

const hiddenStatuses = new Set([
  "draft",
  "pending",
  "private",
  "archived",
  "inactive",
  "trash",
]);

const mapWordpressProject = (project: WordpressProjectResponse): Project => {
  const meta = project.meta ?? {};
  const linkValue = metaValueToString(meta["project_link"]);
  const metaSortOrder = metaValueToNumber(meta["project_sort_order"]);
  const menuOrder = metaValueToNumber(project.menu_order) ?? 0;
  const tagsValue = meta["project_tags"] ?? meta["project_tech_stack"];
  const techStackValue = meta["project_tech_stack"] ?? meta["project_tags"];
  const statusValue = metaValueToString(meta["project_status"] ?? project.status);
  const descriptionFallback = metaValueToString(meta["project_description"]);
  const imageMetaValue = metaValueToString(meta["project_image"]);

  return {
    id: String(project.id),
    name: decode(stripHtml(project.title?.rendered ?? project.slug ?? "")) || project.slug,
    description: stripHtml(project.content?.rendered ?? descriptionFallback),
    link: linkValue.length > 0 ? linkValue : project.link ?? "",
    image: extractFeaturedImage(project._embedded) || resolveAssetUrl(imageMetaValue),
    tags: parseStringArray(tagsValue),
    techStack: parseStringArray(techStackValue),
    status: statusValue || "published",
    sortOrder: metaSortOrder ?? menuOrder,
  };
};

export const fetchProjects = async () => {
  if (useMockData) {
    return mockProjects.map((project) => ({
      ...project,
      image: resolveAssetUrl(project.image),
    }));
  }

  const wordpressProjects = await wordpressFetch<WordpressProjectResponse[]>("wp/v2/project", {
    query: {
      status: "publish",
      per_page: 100,
      _embed: "1",
      order: "asc",
      orderby: "menu_order",
    },
  });

  return wordpressProjects
    .map(mapWordpressProject)
    .filter((project) => {
      const normalizedStatus = (project.status ?? "").toLowerCase();
      return !hiddenStatuses.has(normalizedStatus);
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
};
