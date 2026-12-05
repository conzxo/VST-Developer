// Runs the kit's Python scripts from the tests. Tests that need numpy or Pillow skip, saying why, when they're missing.
import { spawnSync } from 'node:child_process';

export const hasPython = spawnSync('python3', ['--version']).status === 0;
export const hasNumpy = hasPython && spawnSync('python3', ['-I', '-c', 'import numpy, PIL']).status === 0;
export const hasScipy = hasNumpy && spawnSync('python3', ['-I', '-c', 'import scipy']).status === 0;
export const NEEDS_NUMPY = !hasNumpy && 'needs python3 with numpy and Pillow';

export const py = (args, opts = {}) => spawnSync('python3', ['-I', '-B', ...args], { encoding: 'utf8', ...opts });
export const pyCode = (code) => spawnSync('python3', ['-I', '-B', '-c', code], { encoding: 'utf8' });
