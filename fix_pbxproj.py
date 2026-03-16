
import sys
import re

def fix_pbxproj(path):
    print(f"Fixing {path}...")
    with open(path, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    new_lines = []
    in_shell_script = False
    script_lines = []
    current_indent = ""

    count = 0

    for line in lines:
        stripped = line.strip()
        if not in_shell_script:
            if stripped.startswith("shellScript = ("):
                in_shell_script = True
                current_indent = line[:line.find('shellScript')]
                count += 1
            else:
                new_lines.append(line)
        else:
            if stripped == ');':
                in_shell_script = False
                
                full_script_content = []
                for sl in script_lines:
                    # sl is like: "some code", or "some code"
                    # We want to extract content inside the outer quotes
                    # We use regex to be safe about trailing comma
                    m = re.match(r'^"(.*)"(?:,)?$', sl)
                    if m:
                        content = m.group(1)
                        full_script_content.append(content)
                    else:
                        # Fallback if regex fails (unlikely if formatted by xcode/cocoapods)
                        print(f"Warning: Could not parse line: {sl}")
                        # naive strip
                        clean = sl.rstrip(',').strip('"')
                        full_script_content.append(clean)
                
                # Join with literal \n (which is \\n in python string to represent \n in file)
                # But we want the characters \ and n in the file.
                # validation: if we simply join strings, we assume they are already escaped correctly for the inner content.
                joined = '\\n'.join(full_script_content)
                
                new_lines.append(f'{current_indent}shellScript = "{joined}";\n')
                script_lines = []
            else:
                script_lines.append(stripped)

    print(f"Fixed {count} occurrences of malformed shellScript.")
    
    with open(path, 'w', encoding='utf-8') as f:
        f.writelines(new_lines)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 fix_pbxproj.py <path_to_pbxproj>")
        sys.exit(1)
    fix_pbxproj(sys.argv[1])
