const { resolve, join } = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const { mkdtempSync, rmSync } = require('node:fs');
const { build } = require('esbuild');

const ROOT_DIR = resolve(__dirname, '../../..');
const GENERATOR_DIR = resolve(ROOT_DIR, 'tools/pom-generator');
const TSCONFIG = join(GENERATOR_DIR, 'tsconfig.build.json');
const ENTRY_FILE = join(GENERATOR_DIR, 'cli/pom-generate.cli.ts');

async function runGenerator() {
    execFileSync(
        process.execPath,
        [
            require.resolve('typescript/bin/tsc'),
            '--noEmit',
            '-p',
            TSCONFIG,
        ],
        {
            cwd: ROOT_DIR,
            stdio: 'inherit',
        },
    );

    const tempDirectory = mkdtempSync(
        join(GENERATOR_DIR, '.pom-run-'),
    );

    try {
        const outputFile = join(tempDirectory, 'cli.cjs');

        await build({
            absWorkingDir: ROOT_DIR,
            entryPoints: [ENTRY_FILE],
            outfile: outputFile,
            tsconfig: TSCONFIG,
            bundle: true,
            platform: 'node',
            format: 'cjs',
            target: 'node20',
            packages: 'external',
            sourcemap: 'inline',
            logLevel: 'silent',
        });

        const result = spawnSync(
            process.execPath,
            [
                '--enable-source-maps',
                outputFile,
                ...process.argv.slice(2),
            ],
            {
                cwd: ROOT_DIR,
                stdio: 'inherit',
            },
        );

        if (result.error) {
            throw result.error;
        }

        process.exitCode = result.status ?? 1;
    } finally {
        rmSync(tempDirectory, {
            recursive: true,
            force: true,
        });
    }
}

runGenerator().catch((error) => {
    console.error('[POM] Execution failed:', error.message);
    process.exitCode = 1;
});
