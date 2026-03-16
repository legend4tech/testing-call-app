const { withDangerousMod } = require('@expo/config-plugins');
const path = require('path');
const fs = require('fs');

/**
 * Disable User Script Sandboxing in Xcode to fix:
 * "Sandbox: bash deny(1) file-write-create .../ip.txt"
 *
 * The react-native-xcode.sh script writes ip.txt so the app can connect to Metro
 * on physical devices. Xcode's sandbox blocks this by default.
 */
function withDisableScriptSandbox(config) {
  return withDangerousMod(config, [
    'ios',
    async (config) => {
      const projectRoot = config.modRequest.projectRoot;
      const pbxPath = path.join(projectRoot, 'ios', 'KudiCall.xcodeproj', 'project.pbxproj');

      if (!fs.existsSync(pbxPath)) {
        return config;
      }

      let contents = fs.readFileSync(pbxPath, 'utf8');
      if (contents.includes('ENABLE_USER_SCRIPT_SANDBOXING = NO')) {
        return config;
      }

      contents = contents.replace(
        /ENABLE_USER_SCRIPT_SANDBOXING = YES;/g,
        'ENABLE_USER_SCRIPT_SANDBOXING = NO;'
      );
      fs.writeFileSync(pbxPath, contents);

      return config;
    },
  ]);
}

module.exports = withDisableScriptSandbox;
