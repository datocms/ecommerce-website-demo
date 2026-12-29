import { executeQuery } from '@datocms/cda-client';
import type { TadaDocumentNode } from 'gql.tada';
import { requireEnv } from '@/lib/requireEnv';

/**
 * The options that select published content or drafts. The pages and the real-time route
 * (/api/realtime-subscriptions) use the same ones.
 */
export function contentOptions(isDraft = false) {
  return {
    token: requireEnv('DATOCMS_READONLY_API_TOKEN'),
    // The token reads published and draft content: only this option selects which one
    includeDrafts: isDraft,
    // Same as X-Exclude-Invalid in `npm run generate-schema`, so results match the generated types
    excludeInvalid: true,
    ...(isDraft
      ? {
          contentLink: 'v1' as const,
          baseEditingUrl: requireEnv('DATOCMS_BASE_EDITING_URL'),
        }
      : {}),
  };
}

/**
 * Runs a query against the Content Delivery API. Published reads are cached under the "datocms" tag
 * that /api/revalidateCache purges; draft reads skip the cache and carry Content Link metadata.
 */
export async function queryDatoCMS<
  TResult = unknown,
  TVariables = Record<string, unknown>,
>(
  document: TadaDocumentNode<TResult, TVariables>,
  variables?: TVariables,
  isDraft?: boolean,
): Promise<TResult> {
  return executeQuery(document, {
    ...contentOptions(isDraft),
    variables,
    requestInitOptions: {
      cache: isDraft ? 'no-store' : 'force-cache',
      next: isDraft ? undefined : { tags: ['datocms'] },
    },
  });
}
