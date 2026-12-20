# Product shell: sidebar, overview and command palette

The app grew from a top-bar-only layout into a header that carries
navigation, search, view controls and primary actions in one row. We
move navigation to a collapsible sidebar on desktop (top bar remains on
mobile), put an **Overview** of counts at the top of the Panel, and add
a ⌘K command palette over the data the dashboard already polls.
Considered: keeping the single header and only restyling it (the
previous modern-ui pass). Rejected because navigation, status and
actions keep competing for the same row as the fleet grows; the sidebar
is the pattern users already know from MailCheap-class dashboards.
