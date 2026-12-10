export async function pullFromGoogleSheet(webAppUrl, syncKey) {
  const url = new URL(webAppUrl.trim());
  url.searchParams.set('key', syncKey.trim());
  const res = await fetch(url.toString(), { method: 'GET' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || 'Sync failed');
  return json.data;
}

export async function pushToGoogleSheet(webAppUrl, syncKey, state) {
  const res = await fetch(webAppUrl.trim(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      key: syncKey.trim(),
      payload: {
        paidJobs: state.paidJobs,
        affiliateJobs: state.affiliateJobs,
        affiliateEarnings: state.affiliateEarnings,
        brands: state.brands,
        creatorProfile: state.creatorProfile,
      },
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || 'Push failed');
  return json;
}
