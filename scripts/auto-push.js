const { existsSync } = require('node:fs');
const { spawn } = require('node:child_process');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..');
const targetBranch = 'main';
const pollIntervalMs = 1000;
const pushRetryIntervalMs = 15000;

function git(...args) {
  return new Promise((resolve, reject) => {
    const child = spawn('git', args, {
      cwd: repoRoot,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
      } else {
        reject(
          new Error(
            `git ${args.join(' ')} failed (${code}): ${stderr.trim() || stdout.trim()}`
          )
        );
      }
    });
  });
}

function announce(message) {
  console.log(`[auto-push] ${message}`);
}

function announceOnce(message, previousMessage) {
  if (message !== previousMessage) {
    console.error(`[auto-push] ${message}`);
  }
  return message;
}

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function getRelevantChanges(status) {
  const records = status.split('\0');
  const paths = [];
  const snapshot = [];

  for (let index = 0; index < records.length; index += 1) {
    const record = records[index];
    if (!record) {
      continue;
    }

    const code = record.slice(0, 2);
    const filePath = record.slice(3);
    if (filePath !== 'node_modules' && !filePath.startsWith('node_modules/')) {
      paths.push(filePath);
      snapshot.push(`${code} ${filePath}`);
    }

    if (code.includes('R') || code.includes('C')) {
      const previousPath = records[index + 1];
      index += 1;
      if (
        previousPath &&
        previousPath !== 'node_modules' &&
        !previousPath.startsWith('node_modules/')
      ) {
        paths.push(previousPath);
        snapshot.push(`${code} ${previousPath}`);
      }
    }
  }

  return {
    paths: [...new Set(paths)],
    snapshot: snapshot.join('\0'),
  };
}

async function run() {
  let previousStatus = null;
  let unchangedPolls = 0;
  let pendingPush = false;
  let nextPushAttemptAt = 0;
  let lastNotice = '';

  const unpushedCount = Number(
    (await git('rev-list', '--count', `origin/${targetBranch}..${targetBranch}`)).stdout.trim()
  );
  pendingPush = unpushedCount > 0;
  announce(`Watching for saved changes to push to origin/${targetBranch}.`);

  while (true) {
    try {
      const branch = (await git('branch', '--show-current')).stdout.trim();
      if (branch !== targetBranch) {
        lastNotice = announceOnce(
          `Paused: current branch is "${branch || '(detached HEAD)'}"; switch to ${targetBranch}.`,
          lastNotice
        );
        previousStatus = null;
        unchangedPolls = 0;
        await sleep(pollIntervalMs);
        continue;
      }
      lastNotice = '';

      if (pendingPush && Date.now() >= nextPushAttemptAt) {
        try {
          await git('push', 'origin', targetBranch);
          pendingPush = false;
          lastNotice = '';
          announce(`Pushed ${targetBranch} to GitHub.`);
        } catch (error) {
          lastNotice = announceOnce(
            `Push failed; will retry in ${pushRetryIntervalMs / 1000}s. ${error.message}`,
            lastNotice
          );
          nextPushAttemptAt = Date.now() + pushRetryIntervalMs;
        }
      }

      const rawStatus = (
        await git('status', '--porcelain=v1', '-z', '--untracked-files=all')
      ).stdout;
      const { paths, snapshot: status } = getRelevantChanges(rawStatus);

      if (!status) {
        previousStatus = null;
        unchangedPolls = 0;
      } else if (status === previousStatus) {
        unchangedPolls += 1;
      } else {
        previousStatus = status;
        unchangedPolls = 0;
      }

      if (status && unchangedPolls >= 2) {
        const indexedPaths = new Set((await git('ls-files', '-z')).stdout.split('\0'));
        const addablePaths = paths.filter(
          (filePath) =>
            indexedPaths.has(filePath) || existsSync(path.resolve(repoRoot, filePath))
        );
        if (addablePaths.length > 0) {
          await git('add', '-A', '--', ...addablePaths.map((filePath) => `:(literal)${filePath}`));
        }
        const newlyStaged = (await git('diff', '--cached', '--name-only', '-z')).stdout;
        if (newlyStaged) {
          await git(
            'commit',
            '-m',
            `Auto-sync: ${new Date().toISOString().replace('T', ' ').slice(0, 19)} UTC`
          );
          lastNotice = '';
          announce('Committed saved changes.');
          pendingPush = true;
          nextPushAttemptAt = 0;
        }
        previousStatus = null;
        unchangedPolls = 0;
      }
    } catch (error) {
      lastNotice = announceOnce(error.message, lastNotice);
      previousStatus = null;
      unchangedPolls = 0;
    }

    await sleep(pollIntervalMs);
  }
}

run();
