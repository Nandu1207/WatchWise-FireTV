const API_BASE_URL = "http://192.168.29.38:8080";


export type WatchWiseApiResponse = {
  title: string;
  matchScore: number;
  vibe: string;
  requestedRuntimeMinutes: number;
  reason: string;
  source: string;
};

type RecommendationRequest = {
  vibe: string;
  runtime: number;
};

export async function getWatchWiseRecommendation(
  request: RecommendationRequest,
): Promise<WatchWiseApiResponse> {
  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, 10000);

  try {
    console.log('WatchWise: Sending recommendation request', {
      vibe: request.vibe,
      runtime: request.runtime,
      url: `${API_BASE_URL}/api/recommendations`,
    }); 

    const response = await fetch(
      `${API_BASE_URL}/api/recommendations`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          vibe: request.vibe.toUpperCase(),
          runtime: request.runtime,
        }),
        signal: controller.signal,
   
      },
    );

    console.log('WatchWise: HTTP status', response.status);

    if (!response.ok) {
      throw new Error(
        `Recommendation request failed (${response.status})`,
      );
    }

    const data =
      (await response.json()) as WatchWiseApiResponse;

    if (
      !data.title ||
      typeof data.matchScore !== 'number' ||
      !data.reason
    ) {
      throw new Error(
        'The backend returned an invalid recommendation.',
      );
    }

    console.log('WatchWise: Recommendation received', data);

    return data;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error(
        'The request timed out after 10 seconds. Check the connection to the backend.',
      );
    }

    console.error('WatchWise: Request failed', error);
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function checkWatchWiseBackend(): Promise<boolean> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/recommendations/health`,
    );

    return response.ok;
  } catch (error) {
    console.error('WatchWise: Health check failed', error);
    return false;
  }
}

export async function getGroupWatchWiseRecommendation(
  personOneVibe: string,
  personTwoVibe: string,
  personThreeVibe: string,
): Promise<Record<string, unknown>> {
  const response = await fetch(
    `${API_BASE_URL}/api/recommendations/group`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personOneVibe,
        personTwoVibe,
        personThreeVibe,
      }),
    },
  );

  if (!response.ok) {
    throw new Error(
      `Group recommendation failed (${response.status})`,
    );
  }

  return response.json();
}

