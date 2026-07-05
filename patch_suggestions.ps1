$c = [System.IO.File]::ReadAllText('app.js', [System.Text.Encoding]::UTF8)
$r = [System.IO.File]::ReadAllText('replacement_suggestions.txt', [System.Text.Encoding]::UTF8)

# Replace getSuggestionsForTurn using a 100% ASCII regex pattern
$pattern = '(?s)function getSuggestionsForTurn\(turn, prevUserText\).*?(?=\r?\n\s*(?:/\*\*[\s\*]*)*function appendChatBubble)'
$c = [System.Text.RegularExpressions.Regex]::Replace($c, $pattern, $r)

[System.IO.File]::WriteAllText('app.js', $c, [System.Text.Encoding]::UTF8)
