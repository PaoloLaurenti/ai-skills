# Running a worktree's tests apart

For a project that runs its tests in containers and has no recipe of its own for a
worktree. `<card>` is the card's id in lower case.

1. **Start the development service as a compose project of its own**, `docker compose -p
   <card> ...`, with no published ports, and without its dependencies when the tests need
   none. The first build is slow, since its volumes are new.
2. **Mount the main checkout's git folder at the path it has on the host**, `git rev-parse
   --path-format=absolute --git-common-dir`: a worktree keeps its history there, and a
   check that calls git fails without it.
3. **Run the tests with `docker exec`.** A token passed as an environment variable stays in
   the container until it is removed: say so in the report.
4. **A tool the image lacks** is installed in the container by hand and reported.

To remove, on the requester's request: the container, the network `<card>_default`, the
volumes `<card>_*` and the images `<card>-*`.
