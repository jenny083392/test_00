#!/bin/bash

# This script replaces the getSuggestionsForTurn function in app.js
# with the contents of replacement_suggestions.txt using regex.

# Detect available engine and perform replacement
if command -v node >/dev/null 2>&1; then
    echo "Using Node.js to apply patch..."
    node -e '
const fs = require("fs");
try {
    let c = fs.readFileSync("app.js", "utf8");
    const r = fs.readFileSync("replacement_suggestions.txt", "utf8");
    const pattern = /function getSuggestionsForTurn\(turn, prevUserText\)[\s\S]*?(?=\r?\n\s*(?:\/\*\*[\s\*]*)*function appendChatBubble)/;
    if (!pattern.test(c)) {
        console.error("Error: Target pattern not found in app.js");
        process.exit(1);
    }
    c = c.replace(pattern, r);
    fs.writeFileSync("app.js", c, "utf8");
    console.log("Successfully patched app.js using Node.js");
} catch (e) {
    console.error("Error patching file:", e.message);
    process.exit(1);
}
'
elif command -v python3 >/dev/null 2>&1 || command -v python >/dev/null 2>&1; then
    echo "Using Python to apply patch..."
    PYTHON_CMD=$(command -v python3 || command -v python)
    $PYTHON_CMD -c "
import re, sys
try:
    with open('app.js', 'r', encoding='utf-8') as f:
        c = f.read()
    with open('replacement_suggestions.txt', 'r', encoding='utf-8') as f:
        r = f.read()
    pattern = r'(?s)function getSuggestionsForTurn\(turn, prevUserText\).*?(?=\r?\n\s*(?:/\*\*[\s\*]*)*function appendChatBubble)'
    if not re.search(pattern, c):
        print('Error: Target pattern not found in app.js', file=sys.stderr)
        sys.exit(1)
    c = re.sub(pattern, lambda m: r, c)
    with open('app.js', 'w', encoding='utf-8') as f:
        f.write(c)
    print('Successfully patched app.js using Python')
except Exception as e:
    print(f'Error patching file: {e}', file=sys.stderr)
    sys.exit(1)
"
elif command -v perl >/dev/null 2>&1; then
    echo "Using Perl to apply patch..."
    # Verify pattern first
    if perl -0777 -ne 'exit 0 if /function getSuggestionsForTurn\(turn, prevUserText\).*?(?=\r?\n\s*(?:\/\*\*[\s\*]*)*function appendChatBubble)/s; exit 1' app.js; then
        perl -0777 -i -pe 's/function getSuggestionsForTurn\(turn, prevUserText\).*?(?=\r?\n\s*(?:\/\*\*[\s\*]*)*function appendChatBubble)/`cat replacement_suggestions.txt`/se' app.js
        echo "Successfully patched app.js using Perl"
    else
        echo "Error: Target pattern not found in app.js" >&2
        exit 1
    fi
else
    echo "Error: Neither Node.js, Python, nor Perl was found. Please install one of them to run this patch." >&2
    exit 1
fi
