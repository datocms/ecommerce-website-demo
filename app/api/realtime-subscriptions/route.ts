// Called by the browser in draft mode (components/WithRealTimeUpdates/) to open a channel of the
// DatoCMS Real-time Updates API. The API token stays here: the browser gets only the channel URL.

import {
  createChannel,
  RequestRefusedError,
  TooManyRequestsError,
} from 'datocms-listen';
import { draftMode } from 'next/headers';
import { type NextRequest, NextResponse } from 'next/server';
import { contentOptions } from '@/lib/datocms/queryDatoCMS';

// A channel URL expires after some seconds: do not cache the response
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  if (typeof body?.query !== 'string') {
    return NextResponse.json({ error: 'Missing query' }, { status: 400 });
  }

  // The draft mode session selects published content or drafts, not the request body
  const { isEnabled: isDraft } = await draftMode();

  try {
    const { url } = await createChannel(body.query, {
      ...contentOptions(isDraft),
      variables: body.variables,
    });

    return NextResponse.json({ url });
  } catch (error) {
    // The browser tries again after a 429, and stops after the other statuses
    if (
      error instanceof TooManyRequestsError ||
      error instanceof RequestRefusedError
    ) {
      const { status, headers } = error.response;
      const retryAfter = headers.get('Retry-After');

      return new NextResponse(null, {
        status,
        headers: retryAfter ? { 'Retry-After': retryAfter } : {},
      });
    }

    console.error(error);

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
