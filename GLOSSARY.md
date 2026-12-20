# DockerDash

The vocabulary of the dashboard: what the screens call things, so code,
UI copy and docs mean the same by each word.

## Language

**Host**:
A Docker daemon the dashboard can read — this machine or a remote server
reached over `ssh://` or `tcp://`. A **Container** is only identified
together with its Host.
_Avoid_: Server ( UI copy may say "server"; the canonical term is Host),
machine, node

**Container**:
A workload running (or present) on a **Host**, with a state such as
running, paused or exited.
_Avoid_: Instance (unless quoting Docker), task

**Shortcut**:
A saved tile on the **Panel** that opens a URL or a **Container**'s port,
optionally tied to a **Container** for its status and actions.
_Avoid_: Bookmark, favourite (favourite is a property of a Shortcut, not
the thing itself)

**Section**:
A named group of **Shortcuts** on the **Panel**, used to organise a board
that outgrew a flat list.
_Avoid_: Folder, category

**Panel**:
The favourites board: the landing screen of favourite **Shortcuts**,
optionally grouped in **Sections**. Called "Dashboard" in English UI.
_Avoid_: Home (the Overview sits on the Panel, it is not a separate place)

**Overview**:
The summary at the top of the **Panel**: how many **Hosts** answer, how
many **Containers** run or are stopped, how many favourites exist.
_Avoid_: Stats page (per-container numbers live in the container drawer)

**Accesos**:
The management screen (English UI: "Shortcuts") where every **Container**
on every **Host** is listed for adding to, or starring on, the **Panel**.
_Avoid_: Add page (it manages more than adding)

**Notification**:
Something that changed while nobody was looking — a **Container**
started or stopped, a **Host** went offline or came back — recorded so
the user can catch up. A toast confirms an action just taken; a
Notification reports a change from elsewhere.
_Avoid_: Alert (alerts are an admin/operations concept; on this screen
they surface as Notifications)
