import { existsSync } from 'node:fs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const androidDir = path.join(root, 'android');
const manifestPath = path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml');
const cap = process.platform === 'win32' ? 'npx.cmd' : 'npx';

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.status !== 0) {
    throw new Error(`Command failed: ${command} ${args.join(' ')}`);
  }
}

if (!existsSync(manifestPath)) {
  console.log('Creating native Android project with Capacitor...');
  run(cap, ['cap', 'add', 'android']);
}

run(cap, ['cap', 'sync', 'android']);

let manifest = await readFile(manifestPath, 'utf8');
manifest = manifest.replace(/<activity\b([^>]*)>/, (full, attrs) => {
  if (/android:screenOrientation=/.test(attrs)) return full;
  return `<activity${attrs} android:screenOrientation="landscape">`;
});
await writeFile(manifestPath, manifest);

const config = JSON.parse(await readFile(path.join(root, 'capacitor.config.json'), 'utf8'));
const packagePath = config.appId;
const javaDir = path.join(androidDir, 'app', 'src', 'main', 'java', ...packagePath.split('.'));
await mkdir(javaDir, { recursive: true });
const mainActivity = `package ${packagePath};

import android.os.Bundle;
import android.view.View;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        hideSystemUi();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUi();
    }

    private void hideSystemUi() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_FULLSCREEN
        );
    }
}
`;
await writeFile(path.join(javaDir, 'MainActivity.java'), mainActivity);
console.log('Android project is ready. Landscape orientation and immersive fullscreen were configured.');
