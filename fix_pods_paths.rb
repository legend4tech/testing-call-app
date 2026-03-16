
# Fix Pods Paths (libwebp & libdav1d)
require 'fileutils'

pods_project_path = 'ios/Pods/Pods.xcodeproj/project.pbxproj'

if File.exist?(pods_project_path)
  puts "Reading #{pods_project_path}..."
  project_content = File.read(pods_project_path)
  original_content = project_content.dup
  
  # 1. Fix libwebp: dav1d/src/dsp/ -> src/dsp/
  # Handle detailed matching to avoid over-matching
  webp_matches = project_content.scan(/path = (["']?)dav1d\/src\/dsp\//).length
  if webp_matches > 0
    puts "Found #{webp_matches} incorrect 'dav1d/src/dsp/' references."
    project_content.gsub!(/path = (["']?)dav1d\/src\/dsp\//, 'path = \1src/dsp/')
  end
  
  # 2. Fix libdav1d: generate/tmpl_arm/ -> dav1d/src/arm/64/
  # Many files (cdef.S, ipred.S, etc.) are incorrectly pointed to generate/tmpl_arm
  tmpl_matches = project_content.scan(/path = (["']?)generate\/tmpl_arm\//).length
  if tmpl_matches > 0
    puts "Found #{tmpl_matches} incorrect 'generate/tmpl_arm/' references."
    # We assume these files are in src/arm/64 based on file listing
    project_content.gsub!(/path = (["']?)generate\/tmpl_arm\//, 'path = \1dav1d/src/arm/64/')
  end
  
  # 3. Fix libdav1d: src/arm/asm.S -> dav1d/src/arm/asm.S
  # The user reported "src/arm/asm.S file not found"
  # This might be referenced as just "src/arm/asm.S" or similar
  asm_matches = project_content.scan(/path = (["']?)src\/arm\/asm\.S/).length
  if asm_matches > 0
    puts "Found #{asm_matches} incorrect 'src/arm/asm.S' references."
    project_content.gsub!(/path = (["']?)src\/arm\/asm\.S/, 'path = \1dav1d/src/arm/asm.S')
  end
  
  # 4. General src/arm fix (if any other files are missing dav1d/ prefix)
  # Be careful not to double-prefix if it already has dav1d/
  # We look for path = "src/arm/..." WITHOUT dav1d/ before it.
  # This serves as a catch-all.
  general_arm_matches = project_content.scan(/path = (["']?)src\/arm\//).length
  if general_arm_matches > 0
     puts "Found #{general_arm_matches} potential 'src/arm/' references (checking for missing prefix)."
     # This regex is a bit risky, so we verify we don't match dav1d/src/arm/
     # But since we scan the whole file, we can just be specific:
     # Replace path = "src/arm/ with path = "dav1d/src/arm/
     project_content.gsub!(/path = (["']?)src\/arm\//, 'path = \1dav1d/src/arm/')
  end
  
  if project_content != original_content
    File.write(pods_project_path, project_content)
    puts "✅ Successfully updated Pods project paths."
  else
    puts "No changes needed."
    
    # Debug if asm.S is still elusive
    puts "Debug: searching for 'asm.S'..."
    if project_content.include?("asm.S")
        puts "Found 'asm.S' in file!"
    else
        puts "'asm.S' NOT found in file."
    end
  end
else
  puts "Error: Pods project not found at #{pods_project_path}"
end
