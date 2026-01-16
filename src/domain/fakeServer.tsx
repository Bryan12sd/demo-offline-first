const sentIds = new Set<string>();

export const fakeServerSend = async (id: string) => {
  await new Promise<void>(res => setTimeout(res, 500));

  if (sentIds.has(id)) {
    return { ok: true }; // idempotente
  }

  if (Math.random() < 0.3) {
    throw new Error('Network error');
  }

  sentIds.add(id);
  return { ok: true };
};
