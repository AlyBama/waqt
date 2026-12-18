import type { Person } from './planner';

export type Setup = {
  date: string;
  lengthMin: number;
  bufferMin: number;
  people: Person[];
};

export function encodeSetup(setup: Setup): string {
  const json = JSON.stringify(setup);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeSetup(token: string): Setup | null {
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Setup;
    if (!parsed || !Array.isArray(parsed.people) || !parsed.people.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function readHash(): Setup | null {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash) return null;
  const params = new URLSearchParams(hash);
  const plan = params.get('plan');
  return plan ? decodeSetup(plan) : null;
}
