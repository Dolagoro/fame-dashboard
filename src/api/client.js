async function readJson(response) {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.message || "Failed to load dashboard data.";
    throw new Error(message);
  }

  return payload;
}

export async function fetchSummary() {
  const response = await fetch("/api/summary");
  return readJson(response);
}

export async function fetchReps() {
  const response = await fetch("/api/reps");
  return readJson(response);
}

export async function fetchHealth() {
  const response = await fetch("/api/health");
  return readJson(response);
}
