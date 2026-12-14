// Editorial illustrations keyed to individual stories, never to a rotating slot.
export const picks = [
  ["rog-ally-real-time-monitor-fps-power-draw", "hero", "ROG Ally: Track FPS and power draw"],
  ["steamos-3-9-stable-and-remote-play-hdr-october-2026", "deck", "SteamOS 3.9 and Remote Play HDR"],
  ["move-steam-games-handheld-storage-guide", "ssd", "Move Steam games to a new drive"],
] as const;

export function artwork(slug: string, cover: string | null) {
  const pick = picks.find(([id]) => id === slug);
  return pick ? "/magazine/" + pick[1] + ".webp" : cover;
}

export const publicationDate = new Intl.DateTimeFormat("en-GB", {
  day:"numeric", month:"short", year:"numeric", timeZone:"Europe/Prague",
});
