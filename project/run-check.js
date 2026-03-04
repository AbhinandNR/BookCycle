const { exec } = require('child_process');

console.log('🔍 Checking MongoDB Atlas database...\n');

exec('node check-atlas.js', { cwd: __dirname }, (error, stdout, stderr) => {
  if (error) {
    console.log('❌ Error running check:', error.message);
    return;
  }

  console.log('📊 Check Results:');
  console.log(stdout);

  if (stderr) {
    console.log('⚠️ Warnings:', stderr);
  }
});
