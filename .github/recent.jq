($hidden | ascii_downcase | split(",") | map(gsub("\\s"; ""))) as $skip
| [ .items[]
    | select(.repository.private | not)
    | select((.repository.name | ascii_downcase) as $n | $skip | index($n) | not)
    | select(.commit.message | startswith("Update activity graph") | not)
    | (.commit.message | split("\n")[0]) as $msg
    | select(($msg | ascii_downcase) as $m | all($skip[]; . as $h | $h == "" or ($m | contains($h) | not)))
    | { repo: .repository.name, message: $msg[0:100], url: .html_url, date: .commit.author.date }
  ] | .[0:10]
