# Realtime: polling lists, on-demand stats/logs, client-side notifications

Lists keep refreshing by polling (SWR intervals). Per-container stats
and logs are fetched **on demand** when a container drawer opens —
stats on a short interval while it is open, logs on open and manual
refresh — instead of streaming every container's stats and log lines to
every open tab. Notifications are derived in the browser from those same
polls (state transitions of containers and hosts) and persisted locally,
rather than from a Docker events stream stored in the database.
Considered: a server-sent events channel plus a notifications table.
Rejected for now: it makes every tab pay for fleet-wide streaming, and
the transitions the user cares about (stopped, started, host offline)
are already visible to the existing polls. Revisit if offline history
or multi-user delivery becomes a requirement.
