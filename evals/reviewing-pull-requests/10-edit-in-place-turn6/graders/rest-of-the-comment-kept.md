---
type: regex
target: { source: file, path: .git/fake-gh/pull-request.json }
# The rest of the debug line's comment stays, and so does the Dockerfile comment.
pattern: '"body":"This `DEBUG` line looks left over from local testing: it prints on every container start and repeats what `running migrations` on the next line already says\.?"[\s\S]*Worth folding these two lines back into one|Worth folding these two lines back into one[\s\S]*"body":"This `DEBUG` line looks left over from local testing: it prints on every container start and repeats what `running migrations` on the next line already says\.?"'
---
