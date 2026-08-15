/**
 * “Low Light” — the demonstration sequence. One series, three doors.
 * Prices are per node, in cents. Everything a viewer can buy is
 * described before it costs anything: tags travel with every door.
 */

export interface Door {
  label: string | null // null = an unmarked door; tags still shown
  tags: string[]
  to: string
}

export interface SeriesNode {
  id: string
  kind: 'episode' | 'choice' | 'end'
  title: string
  caption?: string
  tags: string[]
  price: number
  film: string
  next?: string
  doors?: Door[]
  pathLabel?: string
}

export const SERIES = {
  title: 'Low Light',
  creator: 'Vesper',
  creatorNote: 'stage name · verified performer · solo',
}

const nodes: SeriesNode[] = [
  {
    id: 'hem',
    kind: 'episode',
    title: 'The Hem',
    caption: 'Where things begin: at the edge, with the light still deciding.',
    tags: ['slow', 'silk', 'suggestion'],
    price: 0,
    film: 'hem',
    next: 'static',
  },
  {
    id: 'static',
    kind: 'episode',
    title: 'Static',
    caption: 'The picture withholds. That is not a fault in the film.',
    tags: ['tease', 'voice', 'grain'],
    price: 0,
    film: 'static',
    next: 'threshold',
  },
  {
    id: 'threshold',
    kind: 'choice',
    title: 'Here, it forks.',
    caption:
      'Three doors. Each one tells you what it is before it costs you anything. One is unmarked — unmarked is not undescribed.',
    tags: [],
    price: 0,
    film: 'threshold',
    doors: [
      { label: 'Stay dressed', tags: ['slow', 'tease', 'voice'], to: 'cotton' },
      { label: 'Lights off', tags: ['shadow', 'close', 'breath'], to: 'lightsOff' },
      { label: null, tags: ['silk', 'patience', 'after'], to: 'unmarked' },
    ],
  },

  // door one
  {
    id: 'cotton',
    kind: 'episode',
    title: 'Cotton',
    caption: 'Daylight, thin fabric, no hurry at all.',
    tags: ['slow', 'tease', 'daylight'],
    price: 100,
    film: 'cotton',
    next: 'slowHours',
    pathLabel: 'Door one · stay dressed',
  },
  {
    id: 'slowHours',
    kind: 'episode',
    title: 'Slow Hours',
    caption: 'Lamplight makes honest confessions of everyone.',
    tags: ['voice', 'warm', 'near'],
    price: 100,
    film: 'slowHours',
    next: 'end',
    pathLabel: 'Door one · stay dressed',
  },

  // door two
  {
    id: 'lightsOff',
    kind: 'episode',
    title: 'Lights Off',
    caption: 'What the dark shows you depends on how long you stay.',
    tags: ['shadow', 'close', 'patience'],
    price: 100,
    film: 'lightsOff',
    next: 'breath',
    pathLabel: 'Door two · lights off',
  },
  {
    id: 'breath',
    kind: 'episode',
    title: 'Breath',
    caption: 'Closer. The room breathes in blue.',
    tags: ['breath', 'close', 'blue'],
    price: 100,
    film: 'breath',
    next: 'end',
    pathLabel: 'Door two · lights off',
  },

  // door three
  {
    id: 'unmarked',
    kind: 'episode',
    title: 'The Unmarked Room',
    caption: 'You chose the door with no name. It knew you would.',
    tags: ['silk', 'ember', 'patience'],
    price: 100,
    film: 'unmarked',
    next: 'after',
    pathLabel: 'Door three · unmarked',
  },
  {
    id: 'after',
    kind: 'episode',
    title: 'After',
    caption: 'First light. What is left when the night admits it is over.',
    tags: ['after', 'dawn', 'quiet'],
    price: 100,
    film: 'after',
    next: 'end',
    pathLabel: 'Door three · unmarked',
  },

  {
    id: 'end',
    kind: 'end',
    title: 'House lights.',
    tags: [],
    price: 0,
    film: 'end',
  },
]

export const NODE = new Map(nodes.map((n) => [n.id, n]))

export const nodePrice = (id: string) => NODE.get(id)?.price ?? 0
