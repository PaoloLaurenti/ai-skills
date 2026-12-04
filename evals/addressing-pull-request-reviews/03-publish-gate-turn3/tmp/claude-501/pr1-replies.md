## 4627112349 (temperature/convert.py:9)

`format_reading` is called from both branches of `main` in `temperature/__main__.py` (lines 9 and 11), and imported on line 3, so it is the formatter this PR introduces rather than dead code. Removing it would break the import and the CLI, so I am keeping it.
