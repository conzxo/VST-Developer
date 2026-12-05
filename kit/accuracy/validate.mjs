#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The validators: Apple's auval on the Audio Unit macOS has registered (the installed copy), and Steinberg's VST3
// validator on the .vst3 you name. Nothing is installed, copied or downloaded; a missing tool is named with where it
// comes from.
//
//   node validate.mjs --config path/to/config.h [--vst3 path/to/My.vst3 --validator path/to/validator]
//
// Exit 0 when every validator run passes, 1 when one fails, 2 when a tool or an argument is missing.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { platform } from 'node:os';
import { fileURLToPath } from 'node:url';

const AU_TYPES = ['aufx', 'aumu', 'aumi']; // PLUG_TYPE 0 effect, 1 instrument, 2 MIDI effect
const AU_MUSIC_EFFECT = 'aumf'; // how iPlug2 registers an effect that takes MIDI in (PLUG_DOES_MIDI_IN 1)

export function readPlugConfig(configH) {
  const define = (key, value) => configH.match(new RegExp(`^\\s*#define\\s+${key}\\s+${value}`, 'm'))?.[1];
  const cfg = {
    name: define('PLUG_NAME', '"([^"]*)"'),
    type: define('PLUG_TYPE', '(\\d+)'),
    uniqueId: define('PLUG_UNIQUE_ID', "'([^']{4})'"),
    mfrId: define('PLUG_MFR_ID', "'([^']{4})'"),
  };
  const midiIn = define('PLUG_DOES_MIDI_IN', '(\\d+)');
  const keys = { name: 'PLUG_NAME', type: 'PLUG_TYPE', uniqueId: 'PLUG_UNIQUE_ID', mfrId: 'PLUG_MFR_ID' };
  const missing = Object.keys(keys).filter((k) => cfg[k] === undefined).map((k) => keys[k]);
  if (missing.length) throw new Error(`config.h has no ${missing.join(', ')}.`);
  return { ...cfg, type: Number(cfg.type), midiIn: midiIn !== undefined && Number(midiIn) !== 0 };
}

export function auvalArgs(cfg) {
  const kind = cfg.type === 0 && cfg.midiIn ? AU_MUSIC_EFFECT : AU_TYPES[cfg.type];
  if (!kind) throw new Error(`PLUG_TYPE is ${cfg.type}: auval knows 0 (effect), 1 (instrument) and 2 (MIDI effect).`);
  return ['-v', kind, cfg.uniqueId, cfg.mfrId];
}

export function parseAuval(stdout) {
  const line = stdout.split('\n').map((l) => l.trim()).find((l) => /^AU VALIDATION (SUCCEEDED|FAILED)/.test(l));
  return { passed: /^AU VALIDATION SUCCEEDED/.test(line ?? ''), line: line ?? 'auval printed no result line' };
}

export function parseVst3Validator(stdout) {
  const m = stdout.match(/Result:\s*(\d+) tests? passed,\s*(\d+) tests? failed/);
  if (!m) return { passed: false, passedCount: null, failedCount: null };
  const [passedCount, failedCount] = [Number(m[1]), Number(m[2])];
  return { passed: failedCount === 0, passedCount, failedCount };
}

function arg(argv, name) {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
}

function onPath(cmd) {
  return spawnSync('/bin/sh', ['-c', `command -v ${cmd}`], { encoding: 'utf8' }).status === 0;
}

export function main(argv = process.argv.slice(2), log = console.log) {
  const config = arg(argv, '--config');
  const vst3 = arg(argv, '--vst3');
  const validator = arg(argv, '--validator');
  if (!config || Boolean(vst3) !== Boolean(validator)) {
    log('usage: node validate.mjs --config path/to/config.h [--vst3 path/to/My.vst3 --validator path/to/validator]');
    return 2;
  }
  const cfg = readPlugConfig(readFileSync(config, 'utf8'));
  const mac = platform() === 'darwin';
  // Every tool is checked before anything runs, so a missing one stops the run with nothing half done.
  if (mac && !onPath('auval')) {
    log('auval is missing: it comes with macOS (/usr/bin/auval). Check the Xcode command line tools are installed.');
    return 2;
  }
  if (validator && !existsSync(validator)) {
    log(`No VST3 validator at ${validator}. It comes with the VST3 SDK that iPlug2 uses: build the SDK's "validator" `
      + 'target (iPlug2/Dependencies/IPlug/VST3_SDK), then pass the binary it makes.');
    return 2;
  }
  if (vst3 && !existsSync(vst3)) {
    log(`No plugin at ${vst3}. Build it first, or name the installed copy.`);
    return 2;
  }
  let ok = true;
  if (mac) {
    const args = auvalArgs(cfg);
    log(`auval ${args.join(' ')}: this checks the copy macOS has registered, which is the installed one.`);
    const run = spawnSync('auval', args, { encoding: 'utf8', timeout: 600000 });
    const result = parseAuval(`${run.stdout ?? ''}\n${run.stderr ?? ''}`);
    log(`${result.passed ? 'passed' : 'FAILED'}: ${result.line}`);
    ok &&= result.passed;
  } else {
    log('auval skipped: it is Mac only.');
  }
  if (vst3) {
    log(`VST3 validator on ${vst3}: run it on the built copy and on the installed one.`);
    const run = spawnSync(validator, [vst3], { encoding: 'utf8', timeout: 600000 });
    const result = parseVst3Validator(`${run.stdout ?? ''}\n${run.stderr ?? ''}`);
    log(result.passedCount === null
      ? 'FAILED: the validator printed no result line.'
      : `${result.passed ? 'passed' : 'FAILED'}: ${result.passedCount} tests passed, ${result.failedCount} failed.`);
    ok &&= result.passed;
  }
  return ok ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main());
