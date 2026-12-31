// How each project looks in the /lab book. The facts (title, hook, date, ...) come from
// data/portfolioData.js; this only adds the page design, keyed by project id.
//   short:    name in the book's table of contents
//   headline: two lines; *word* is set in the italic serif
//   art:      /lab/art/<art>.mp4 + .jpg, rendered by tools/blender/build-art.sh
//   light:    true when the artwork is bright and needs dark text
// A project without an entry here still gets a page, with its title on a plain backdrop.
export const pageDesigns = {
  'india-air-quality': { short: 'Air quality', headline: ['Reading', "India's *air*"], art: 'air' },
  'spacex-landing': { short: 'SpaceX landings', headline: ['Up, down,', '*upright*'], art: 'falcon' },
  'nova-chatbot': { short: 'Nova chatbot', headline: ['It listens, then', 'calls a *human*'], art: 'nova', light: true },
  'jarvis-assistant': { short: 'Jarvis assistant', headline: ['Say the word,', 'it *acts*'], art: 'jarvis' },
  'YOLO': { short: 'License plates', headline: ['Every plate,', '*read* at a glance'], art: 'yolo' },
  'distributed-load-balancer': { short: 'Load balancer', headline: ['Many GPUs,', 'one *calm* queue'], art: 'balancer' },
  'aegis': { short: 'Aegis Protocol', headline: ['Reliable, over', 'the *unreliable*'], art: 'aegis' },
  'marketplace': { short: 'Marketplace', headline: ['A whole market', 'in *one* stack'], art: 'marketplace', light: true },
  'door-locker': { short: 'Door locker', headline: ['Two chips', 'guard *one* door'], art: 'locker' },
  'dino-agent': { short: 'Dino agent', headline: ['It *learned*', 'when to jump'], art: 'dino', light: true },
  'elearning-platform': { short: 'E-learning', headline: ['From course', 'to *career*'], art: 'elearning', light: true },
  'app-rating-predictor': { short: 'App ratings', headline: ['Five stars,', '*predicted*'], art: 'rating' },
  'dc-motor-control': { short: 'Motor control', headline: ['Turn, settle,', 'stop *exactly* there'], art: 'motor' },
  'washing-machine': { short: 'Washing machine', headline: ['Wash, rinse,', '*verify*'], art: 'washer', light: true },
  'mips-processor': { short: 'MIPS processor', headline: ['A processor', 'from *scratch*'], art: 'mips' },
};
