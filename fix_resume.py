with open('/workspace/app-cngywefmqxvl/src/pages/seeker/ResumeBuilder.tsx', 'r') as f:
    lines = f.readlines()

new_lines = []
for i, line in enumerate(lines):
    if 111 <= i <= 154: # Remove previous bad insert line 111+
        continue
    new_lines.append(line)

with open('/workspace/app-cngywefmqxvl/src/pages/seeker/ResumeBuilder.tsx', 'w') as f:
    f.writelines(new_lines)
