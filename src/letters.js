// Hand-lettered words. They are pictures: the font's licence does not allow shipping the font.
export const slug = (s) =>
  s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const banners = ['Stagger!', 'Break!', 'Blocked!', 'The road is open', 'Victory', 'Party down', 'Out of time', 'Level up!', 'A new slot opens', 'The Party']
// A short cry inside a spoken line jumps out over the stage.
export const shout = (line) => line.match(/(?:^|[.!?…] )([^.!?…]{1,13}!)/)?.[1] ?? null
export const letter = (words, kind = '') =>
  `<img class="letter ${kind}" src="${window.SHIFTLINE_LETTERS?.[slug(words)] ?? 'letters/' + slug(words) + '.png'}" alt="${words}" onerror="this.replaceWith(this.alt)">`
