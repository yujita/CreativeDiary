const esbuild = require('esbuild');
const fs = require('fs');

const isWatch = process.argv.includes('--watch');

// Custom plugin to wrap output for GAS compatibility
const gasWrapperPlugin = {
  name: 'gas-wrapper',
  setup(build) {
    build.onEnd((result) => {
      if (result.errors.length > 0) return;

      const outfile = build.initialOptions.outfile;
      let code = fs.readFileSync(outfile, 'utf8');

      // Add top-level GAS entry points that call into the bundled module
      const gasExports = `
// GAS entry points
function doPost(e) {
  return CreativeDiary.doPost(e);
}

function doGet(e) {
  return CreativeDiary.doGet(e);
}
`;
      fs.writeFileSync(outfile, code + gasExports);
    });
  },
};

const buildOptions = {
  entryPoints: ['src/main.ts'],
  bundle: true,
  outfile: 'dist/code.js',
  platform: 'neutral',
  target: 'es2020',
  format: 'iife',
  globalName: 'CreativeDiary',
  minifySyntax: false,
  minifyWhitespace: false,
  plugins: [gasWrapperPlugin],
};

if (isWatch) {
  esbuild.context(buildOptions).then(ctx => ctx.watch());
  console.log('Watching for changes...');
} else {
  esbuild.build(buildOptions).then(() => {
    console.log('Build complete.');
  });
}
