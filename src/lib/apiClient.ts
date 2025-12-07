// This file is simplified to only handle mock data toggle. 
// WordPress specific logic has been removed in favor of Strapi.

export const useMockData = (import.meta.env.VITE_USE_MOCK_DATA ?? "false") === "true";

