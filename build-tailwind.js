const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔄 Building Tailwind CSS...');

// Ensure dist directory exists
const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Run Tailwind CSS build
exec('npx tailwindcss -i ./styles.css -o ./dist/output.css --minify', (error, stdout, stderr) => {
  if (error) {
    console.error(`❌ Error building Tailwind CSS: ${error.message}`);
    return;
  }
  if (stderr) {
    console.error(`⚠️ Tailwind warning: ${stderr}`);
  }
  console.log('✅ Tailwind CSS built successfully!');
  console.log(`📁 Output: ${path.join(distDir, 'output.css')}`);
  
  // Copy to main CSS file if needed
  fs.copyFileSync(
    path.join(distDir, 'output.css'),
    path.join(__dirname, 'styles-output.css')
  );
});