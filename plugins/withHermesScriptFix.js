const { withDangerousMod } = require('@expo/config-plugins');
const path = require('path');
const fs = require('fs');

/**
 * Fix Hermes script phase Xcode warning:
 * "Run script build phase '[CP-User] [Hermes] Replace Hermes for the right configuration, if needed'
 * will be run during every build because it does not specify any outputs."
 *
 * Adds always_out_of_date = '1' to the Hermes script phase via Podfile post_install.
 */
function withHermesScriptFix(config) {
  return withDangerousMod(config, [
    'ios',
    async (config) => {
      const projectRoot = config.modRequest.projectRoot;
      const podfilePath = path.join(projectRoot, 'ios', 'Podfile');

      if (!fs.existsSync(podfilePath)) {
        return config;
      }

      let contents = fs.readFileSync(podfilePath, 'utf8');

      const hermesFix = `
    # Fix Hermes script phase warning: "will be run during every build because it does not specify any outputs"
    installer.pods_project.targets.each do |target|
      next unless target.name == 'hermes-engine'
      target.shell_script_build_phases.each do |phase|
        if phase.name&.include?('[Hermes] Replace Hermes')
          phase.always_out_of_date = '1'
        end
      end
    end`;

      // Only add if not already present
      if (!contents.includes('phase.always_out_of_date')) {
        // Insert after react_native_post_install(...) and before the post_install block's "end"
        // Use [\s\S]*? to match across lines; \n\s+\) finds the closing paren of the call
        contents = contents.replace(
          /(react_native_post_install\([\s\S]*?\n\s+\))\s*\n(\s+end\s*\n\s*end)/m,
          `$1\n${hermesFix}\n$2`
        );
        fs.writeFileSync(podfilePath, contents);
      }

      return config;
    },
  ]);
}

module.exports = withHermesScriptFix;
