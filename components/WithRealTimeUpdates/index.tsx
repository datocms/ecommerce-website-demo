// Client-only (uses a hook): rendered from each route's 'use client' RealTime.tsx via
// generateRealtimeComponent.

import { useQuerySubscription } from 'react-datocms/use-query-subscription';
import type { GlobalPageProps } from '@/lib/globalPageProps';
import type { ContentPage, RealtimeUpdatesProps } from './types';

export default function WithRealTimeUpdates<
  PageProps extends GlobalPageProps,
  TResult = unknown,
  TVariables = Record<string, unknown>,
>({
  initialData,
  query,
  variables,
  children,
  pageProps,
}: RealtimeUpdatesProps<PageProps, TResult, TVariables> & {
  children: ContentPage<PageProps, TResult>;
}) {
  // If the subscription does not start, or stops, `data` keeps the last content received
  const { data } = useQuerySubscription({
    channelCreationUrl: '/api/realtime-subscriptions',
    query,
    variables,
    initialData,
  });

  if (!data) return null;

  return children({ ...pageProps, data });
}
