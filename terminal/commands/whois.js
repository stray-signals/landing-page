import { getTimeBlock, TIME_BLOCKS } from '../../scripts/time.js';

const ENTITIES = {
  stray: () => {
    const bio = TIME_BLOCKS[getTimeBlock()].whoami;
    const card = [
      '--- SIGNAL CARD ---',
      'entity: StraySignal',
      'domain: straysignals.dev',
      'signal: contact@straysignals.dev',
      'source: github.com/stray-signals',
      '-------------------',
      'you can also reach me the old-fashioned way.',
    ].join('\n');

    return `${bio}\n\n${card}`;
  },
  operator: () => [
    'the operator. the one on the other side of the glass.',
    'keeps the machine running. writes the long transmissions.',
    'name on file: ▓▓▓▓▓▓',
  ].join('\n'),
  photographer: () => [
    "the photographer. the operator's favourite client. also his only one.",
    "takes pictures of other people's kids for a living. pigeonhole exists because of her.",
    'files bug reports in person. usually over dinner. they get fixed fast.',
    'name on file: ▓▓▓▓▓▓. the operator says releasing it is above his pay grade.',
  ].join('\n'),
  child: () => [
    'the child. smallest entity on file. roam is being built for him.',
    'known on the local frequencies as little fox.',
    'photographs everything. then tells you a story about each one.',
    'clearance level: snacks.',
    "name on file: ▓▓▓▓▓▓. he'll tell you himself when he's ready.",
  ].join('\n'),
};

// other names people might type; they aren't listed
const ALIASES = {
  client: 'photographer',
  'key consumer': 'photographer',
  kid: 'child',
  son: 'child',
  'little fox': 'child',
  fox: 'child',
};

export default {
  name: 'whois',
  description: 'look up an entity',
  usage: 'whois <entity>',
  handler: (args) => {
    const target = args.trim().toLowerCase();
    if (!target) return `known entities: ${Object.keys(ENTITIES).join(', ')}\ntry "whois <name>".`;

    const lookup = ENTITIES[ALIASES[target] || target];
    if (!lookup)  return `whois: unknown entity "${target}".`;

    return lookup();
  },
};
