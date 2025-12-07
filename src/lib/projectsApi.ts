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
  };
  tags: string[]; // JSON array
  techStack: string[]; // JSON array
  status: string;
  sortOrder: number;
}

const mapStrapiProject = (data: StrapiProjectAttributes & { id: number }): Project => {
  const project = data;
  const imageUrl = project.image?.data?.attributes?.url || "";

  return {
    id: String(project.id),
    name: project.name,
    description: project.description,
    link: project.link,
    image: resolveAssetUrl(imageUrl),
    tags: project.tags || [],
    techStack: project.techStack || [],
    status: project.status || "active",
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
    .filter((project) => project.status !== 'archived'); // Basic filtering if needed, though 'status' field exists.
};

