#!/usr/bin/env node
'use strict';

const path = require('node:path');
const { run } = require('../../host/arm-control/session');
const { GravityModel } = require('../../host/arm-control/GravityModel');
const { loadConfiguration } = require('../../host/arm-control/configuration');
const { Replay } = require('./Replay');

const USAGE = `npm run replay -- MODEL POSES.json --port PORT [--run] [--compact]
npm run replay -- CONFIG.json RECORDING [--port PORT] [--run] [--compact]
MODEL: so101 or so102
Without --run: read-only preflight and preview.
--port overrides followerPort for this invocation.
--compact: smaller feedback packets; no intermediate planner positions or PID terms.`;
function parse(args) {
  if (args.length === 1 && args[0] === '--help') return { help: true };
  const [profile, replayFile] = args;
  if ([profile, replayFile].some(arg => !arg || arg.startsWith('--'))) throw new Error(USAGE);
  const bundled = profile === 'so101' || profile === 'so102';
  const filename = bundled ? path.resolve(__dirname, '../../host/arm-control/profiles', profile, 'controller.json') : profile;
  const options = { filename, replayFile, move: false };
  for (let i = 2; i < args.length; i++) {
    const flag = args[i];
    if (flag === '--run' && !options.move) options.move = true;
    else if (flag === '--compact' && !options.compact) options.compact = true;
    else if (flag === '--port' && !options.port) {
      options.port = args[++i];
      if (!options.port?.trim() || options.port.startsWith('-')) throw new Error(USAGE);
    } else throw new Error(USAGE);
  }
  if (bundled && !options.port) throw new Error('Specify --port PORT for the bundled arm profile');
  return options;
}

async function main(args) {
  const options = parse(args);
  if (options.help) { console.log(USAGE); return; }
  const config = await loadConfiguration(options.filename);
  if (options.port) config.followerPort = options.port;
  const gravity = config.gravityModel ? await GravityModel.load(path.resolve(path.dirname(options.filename), config.gravityModel)) : undefined;
  const source = await Replay.load(options.replayFile, config);
  if (options.compact) source.detailedAll = false;
  const abort = new AbortController(), stop = () => abort.abort();
  process.on('SIGINT', stop); process.on('SIGTERM', stop);
  try { await run(config, { move: options.move, source, gravity, signal: abort.signal }); }
  finally { process.off('SIGINT', stop); process.off('SIGTERM', stop); }
}
if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { parse, main };
