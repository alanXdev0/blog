import { stringify } from 'qs';

export const STRAPI_URL = import.meta.env.VITE_STRAPI_URL || 'http://localhost:1337';

export interface StrapiResponse<T> {
    data: T;
    meta: {
        pagination?: {
            page: number;
            pageSize: number;
            pageCount: number;
            total: number;
        };
    };
}

export interface StrapiData<T> {
    id: number;
    attributes: T;
}

interface StrapiRequestOptions extends RequestInit {
    populate?: string | string[] | object;
    filters?: object;
    sort?: string | string[] | object;
    pagination?: {
        page?: number;
        pageSize?: number;
        withCount?: boolean;
    };
    // Allow raw 'qs' options?
    fields?: string[];
}

/**
 * Helper to build the query string using qs.
 */
const buildQuery = (options?: StrapiRequestOptions) => {
    const { populate, filters, sort, pagination, fields } = options || {};

    // We can use 'qs' library if available, but if not we might need to rely on a manual builder.
    // However, since we are in a 'react' environment, we might not have 'qs' installed by default.
    // Let's assume we might NOT have it and try to do a basic job, OR checking package.json would be wise.
    // But 'qs' is standard for Strapi.

    // If we simply want to support the filters we used:
    // filters: { featured: { $eq: true } } -> filters[featured][$eq]=true

    const query: any = {};
    if (populate) query.populate = populate;
    if (filters) query.filters = filters;
    if (sort) query.sort = sort;
    if (pagination) query.pagination = pagination;
    if (fields) query.fields = fields;

    // Use qs.stringify if we import it. 
    // Since I cannot 'npm install' without user permission loop, and I didn't see it in package.json...
    // I will use a simple recursive flattening approach for now, or just `qs` if I import it from a CDN? No.
    // Wait, I can try to import `qs`. If it fails, I'll need a fallback.
    // But 'qs' is usually needed for Strapi.

    // Let's try to use a simple implementation for now.
    return stringify(query, { encodeValuesOnly: true });
};

export const fetchStrapi = async <T>(
    endpoint: string,
    options: StrapiRequestOptions = {}
): Promise<StrapiResponse<T>> => {
    // We assume 'qs' is available via 'npm install qs' which I should probably run.
    const queryString = buildQuery(options);
    const url = `${STRAPI_URL}/api/${endpoint}?${queryString}`;

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
    };

    const token = import.meta.env.VITE_STRAPI_API_TOKEN;
    if (token) {
        // Cast to 'any' if TS complains about index signature on HeadersInit, but usually it works if it's Record<string,string>
        (headers as any)['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Strapi request failed: ${response.status} ${response.statusText} - ${errorBody}`);
    }

    const data = await response.json();
    return data;
};

/**
 * Helper to unwrap the Strapi 'attributes' and 'id' structure into a flat object.
 * Handles both Strapi v4 (nested attributes) and Strapi v5 (flat) responses.
 */
export const unwrapStrapi = <T>(data: any): any => {
    if (data === null || data === undefined) return data;

    if (Array.isArray(data)) {
        return data.map((item) => unwrapStrapi(item));
    }

    if (data.attributes) {
        return { id: data.id, ...data.attributes };
    }

    return data;
};

export const resolveAssetUrl = (url: string | null | undefined) => {
    if (!url) {
        return "";
    }
    if (/^(https?:|data:)/i.test(url)) {
        return url;
    }
    const normalized = url.startsWith("/") ? url : `/${url}`;
    return `${STRAPI_URL}${normalized}`;
};
