import { fetchStrapi, unwrapStrapi, resolveAssetUrl, type StrapiData } from "@/lib/strapiClient";
import type { Project } from "@/types/content";
import { useMockData } from "@/lib/apiClient";
import { mockProjects } from "@/lib/mockData";

// Strapi Types
interface StrapiProjectAttributes {
  name: string;
  description: string;
  link: string;
  image: {
    data: {
      attributes: {
        url: string;
      };
    } | null;
  } | { url: string; }; // v4 or v5 flat
  tags: string[]; // JSON array
  techStack: string[]; // JSON array
  projectStatus: string; // Renamed from status based on user feedback
  sortOrder: number;
}

const mapStrapiProject = (data: StrapiProjectAttributes & { id: number }): Project => {
  const project = data;
  const imageUrl = (project.image as any)?.data?.attributes?.url || (project.image as any)?.url || "";

  return {
    id: String(project.id),
    name: project.name,
    description: project.description,
    link: project.link,
    image: resolveAssetUrl(imageUrl),
    tags: project.tags || [],
    techStack: project.techStack || [],
    status: project.projectStatus || "active",
    sortOrder: project.sortOrder ?? 0,
  };
};


export const fetchProjects = async () => {
  if (useMockData) {
    return mockProjects.map((project) => ({
      ...project,
      image: resolveAssetUrl(project.image),
    }));
  }

  const response = await fetchStrapi<StrapiData<StrapiProjectAttributes>[]>("projects", {
    populate: "image",
    sort: "sortOrder:asc",
  });

  const projects = unwrapStrapi(response.data) as (StrapiProjectAttributes & { id: number })[];

  return projects
    .map(mapStrapiProject)
    .filter((project) => project.status !== 'archived');
};

