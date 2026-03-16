
# Fix Libwebp Paths
require 'fileutils'

pods_project_path = 'ios/Pods/Pods.xcodeproj/project.pbxproj'

if File.exist?(pods_project_path)
  puts "Reading #{pods_project_path}..."
  project_content = File.read(pods_project_path)
  original_content = project_content.dup
  
  # Count matches
  matches = project_content.scan(/path = (["']?)dav1d\/src\/dsp\//).length
  puts "Found #{matches} incorrect 'dav1d/src/dsp/' references."
  
  if matches > 0
    # Fix paths
    # Matches: path = dav1d/src/dsp/file.c OR path = "dav1d/src/dsp/file.c"
    # Replaces with: path = src/dsp/file.c OR path = "src/dsp/file.c"
    # Using \1 to preserve the quote if it exists
    project_content.gsub!(/path = (["']?)dav1d\/src\/dsp\//, 'path = \1src/dsp/')
    
    File.write(pods_project_path, project_content)
    puts "✅ Successfully fixed #{matches} libwebp file paths."
  else
    puts "No incorrect paths found. Already fixed?"
    
    # Debug: Print what IS there for yuv_mips_dsp_r2.c
    if project_content.include?("yuv_mips_dsp_r2.c")
        puts "Debug context for yuv_mips_dsp_r2.c:"
        puts project_content.lines.grep(/yuv_mips_dsp_r2\.c/).first(3)
    end
  end
else
  puts "Error: Pods project not found at #{pods_project_path}"
end
