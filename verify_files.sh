#!/bin/bash
echo "Verifying all project files..."
echo ""
echo "ROOT FILES:"
for file in package.json tsconfig.json README.md .eslintrc.json .prettierrc; do
  [ -f "$file" ] && echo "✓ $file" || echo "✗ MISSING: $file"
done
echo ""
echo "SRC FILES:"
find src -name "*.ts" | while read file; do
  [ -f "$file" ] && echo "✓ $file" || echo "✗ MISSING: $file"
done
echo ""
echo "Total TypeScript files: $(find src -name '*.ts' | wc -l | tr -d ' ')"
