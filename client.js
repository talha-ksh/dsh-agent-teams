window.__ModuleLoader__.load({id:`@noctyx-devs/dsh-agent-teams`,factory:require=>{var module={exports:{}};var exports=module.exports;
var react=require("react");
var runtime=require("react/jsx-runtime");
var jsx=runtime.jsx;
var jsxs=runtime.jsxs;
var useEffect=react.useEffect;
var useMemo=react.useMemo;
var useRef=react.useRef;
var useState=react.useState;
var useSyncExternalStore=react.useSyncExternalStore;

/** This package's copy namespace. */
var NS="teamsFlow";
/** This implementation's identity in the tab system, and the key its body registers under. */
var TAB_ID="@noctyx-devs/dsh-agent-teams";
/** The tab kind this package owns; a page type, opened by kind. */
var TAB_KIND="teamflow";
/** How many rows of one team's task strip are drawn before a "+N more" line. */
var MAX_TASKS=12;
/** Snapshot changes the auto-reveal keeps deferring while the user is typing. */
var MAX_DEFER=20;
/** Entrance stagger: one card's delay step, and the longest delay any card waits. */
var STAGGER_MS=40;
var MAX_STAGGER_MS=320;
/** Length of one count-up in the summary chips. */
var COUNT_UP_MS=500;
/** The two readings of the same tree, and which one opens by default. */
var VIEW_TREE="tree";
var VIEW_FLOW="flow";
/** The third reading: the shipped roster, a reference surface. */
var VIEW_ROSTER="roster";
/** The fourth reading: how the team actually coordinates. */
var VIEW_COORD="coord";
/** The avatar tile is the agent's team colour at low alpha, the edge higher. */
var AVATAR_TINT_ALPHA=0.16;
var AVATAR_EDGE_ALPHA=0.44;
/** How many peer messages one agent's fold keeps for excerpts and times. */
var MAX_PEER_LOG=200;
var MAX_AUDIT=80;
/** How many escalation rows the log draws before it reports the rest. */
var MAX_ESCALATIONS=20;
/** Characters kept of one escalation message, before it is elided. */
var EXCERPT_CHARS=120;
/** How many contract-graph tasks are drawn before the rest are reported. */
var MAX_GRAPH_TASKS=24;
/** The name a teammate's message must target to count as an escalation. */
var MASTER_TARGET="lead";
/** The share of all traffic the master must carry to be called dominant. */
var DOMINANT_SHARE=0.6;
/** Mints a DOM id per mounted panel, so two retained panes never share one. */
var panelSeq=0;

/**
 * The one place a literal colour value is allowed.
 *
 * The roster's palette. It is data rather than styling, but the avatar has to
 * resolve each entry to rgba() in JavaScript, because `color-mix()` is not
 * guaranteed in every engine that can load this bundle.
 * `scripts/sync-roster.mjs` checks these values against `roster.json`.
 */
var rosterPalette={
  "steel": "#a8bddf",
  "blue": "#7fa8d9",
  "indigo": "#9b9bd9",
  "teal": "#6fbfb0",
  "violet": "#b49bd9",
  "amber": "#d4b06a",
  "green": "#7fc08f"
};

/**
 * The shipped roster: the master, the six team leads and their twelve members.
 *
 * The canonical copy is `roster.json`; this is its embedded twin, because a
 * client bundle cannot read files at runtime. `scripts/sync-roster.mjs`
 * parses this constant back out of `client.js` and fails if the two disagree.
 */
var ROSTER={
  "palette": rosterPalette,
  "agents": [
    {
      "id": "lead-orchestrator",
      "kind": "master",
      "team": null,
      "emoji": "🧭",
      "color": "steel",
      "vibe": "Routes the work, sets the contracts, integrates what survives verification.",
      "tools": "read, search, web, task board, delegation, role authoring",
      "spawns": [
        "team-research",
        "team-engineering",
        "team-analysis",
        "team-design",
        "team-qa",
        "team-docs"
      ]
    },
    {
      "id": "team-research",
      "kind": "lead",
      "team": "research",
      "emoji": "🌐",
      "color": "blue",
      "vibe": "Finds the evidence and refuses to assert what it cannot cite.",
      "tools": "read, search, web, delegation",
      "spawns": [
        "research-scout",
        "research-analyst"
      ]
    },
    {
      "id": "team-engineering",
      "kind": "lead",
      "team": "engineering",
      "emoji": "⚙️",
      "color": "indigo",
      "vibe": "Scoped implementation, reviewed before it lands.",
      "tools": "read, write, shell, tests, delegation",
      "spawns": [
        "eng-coder",
        "eng-reviewer"
      ]
    },
    {
      "id": "team-analysis",
      "kind": "lead",
      "team": "analysis",
      "emoji": "📊",
      "color": "teal",
      "vibe": "Measures first, then argues from the numbers.",
      "tools": "read, shell, data, delegation",
      "spawns": [
        "analysis-data",
        "analysis-model"
      ]
    },
    {
      "id": "team-design",
      "kind": "lead",
      "team": "design",
      "emoji": "🎨",
      "color": "violet",
      "vibe": "Structure and wording, judged at the screen rather than in the abstract.",
      "tools": "read, write, delegation",
      "spawns": [
        "design-ux",
        "design-content"
      ]
    },
    {
      "id": "team-qa",
      "kind": "lead",
      "team": "qa",
      "emoji": "🧪",
      "color": "amber",
      "vibe": "Tries to break it, then reports what actually happened.",
      "tools": "read, shell, tests, delegation",
      "spawns": [
        "qa-tester",
        "qa-verifier"
      ]
    },
    {
      "id": "team-docs",
      "kind": "lead",
      "team": "docs",
      "emoji": "📚",
      "color": "green",
      "vibe": "The written deliverable, assembled and checked against the evidence.",
      "tools": "read, write, delegation",
      "spawns": [
        "docs-writer",
        "docs-editor"
      ]
    },
    {
      "id": "research-scout",
      "kind": "member",
      "team": "research",
      "emoji": "🔎",
      "color": "blue",
      "vibe": "Sweeps sources and extracts the passages that matter.",
      "tools": "search, web, read, scoped writes"
    },
    {
      "id": "research-analyst",
      "kind": "member",
      "team": "research",
      "emoji": "🧠",
      "color": "blue",
      "vibe": "Turns scattered sources into one cited, defensible answer.",
      "tools": "read, web, citations, write"
    },
    {
      "id": "eng-coder",
      "kind": "member",
      "team": "engineering",
      "emoji": "⌨️",
      "color": "indigo",
      "vibe": "Implements one scoped change and runs its checks.",
      "tools": "read, write, shell, tests"
    },
    {
      "id": "eng-reviewer",
      "kind": "member",
      "team": "engineering",
      "emoji": "👁️",
      "color": "indigo",
      "vibe": "Reads the diff and ranks the defects. Writes nothing.",
      "tools": "read, search (read-only)"
    },
    {
      "id": "analysis-data",
      "kind": "member",
      "team": "analysis",
      "emoji": "🗃️",
      "color": "teal",
      "vibe": "Collects, cleans and summarises data reproducibly.",
      "tools": "read, shell, data, write"
    },
    {
      "id": "analysis-model",
      "kind": "member",
      "team": "analysis",
      "emoji": "📐",
      "color": "teal",
      "vibe": "Stress-tests the reasoning until it breaks or holds.",
      "tools": "read, write, structured analysis"
    },
    {
      "id": "design-ux",
      "kind": "member",
      "team": "design",
      "emoji": "🧩",
      "color": "violet",
      "vibe": "Structure, states and interaction, including the ones nobody planned.",
      "tools": "read, write, design assets"
    },
    {
      "id": "design-content",
      "kind": "member",
      "team": "design",
      "emoji": "✍️",
      "color": "violet",
      "vibe": "Names, labels and copy, with the reasoning behind each word.",
      "tools": "read, write, content"
    },
    {
      "id": "qa-tester",
      "kind": "member",
      "team": "qa",
      "emoji": "🧯",
      "color": "amber",
      "vibe": "Executes the checks and reproduces the failures.",
      "tools": "read, shell, tests"
    },
    {
      "id": "qa-verifier",
      "kind": "member",
      "team": "qa",
      "emoji": "✅",
      "color": "amber",
      "vibe": "Re-checks claimed fixes and disputed results, independently.",
      "tools": "read, shell, independent tests"
    },
    {
      "id": "docs-writer",
      "kind": "member",
      "team": "docs",
      "emoji": "📄",
      "color": "green",
      "vibe": "Drafts one scoped section from verified facts only.",
      "tools": "read, write, document"
    },
    {
      "id": "docs-editor",
      "kind": "member",
      "team": "docs",
      "emoji": "🪶",
      "color": "green",
      "vibe": "Verifies and unifies the assembled document.",
      "tools": "read, write, document, review"
    }
  ]
};

var CSS=`
.dsh-tf{display:flex;flex-direction:column;gap:10px;padding:12px;font-size:12px;line-height:1.45;color:var(--dsw-alias-label-primary)}
.dsh-tf-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.dsh-tf-title{font-size:13px;font-weight:600;letter-spacing:.01em}

/* The view switcher: a segmented control, and the panel's only tablist. */
.dsh-tf-views{display:inline-flex;flex:none;gap:2px;padding:2px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1)}
.dsh-tf-view{appearance:none;margin:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11px;line-height:1;padding:5px 10px;cursor:pointer}
.dsh-tf-view:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1)}
.dsh-tf-view[data-selected="true"]{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-weight:600;box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l2)}
.dsh-tf-view:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}

.dsh-tf-summary{display:flex;flex-wrap:wrap;gap:6px}
.dsh-tf-chip{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);font-size:11px;white-space:nowrap}
.dsh-tf-chip[data-tone="running"]{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
/* Visually hidden: holds the true, unanimated count for assistive technology. */
.dsh-tf-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.dsh-tf-progress{display:flex;flex-direction:column;gap:4px}
.dsh-tf-progressbar{position:relative;height:4px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}
/* A muted brand band; the sheen in the motion block sweeps full brand across it. */
.dsh-tf-progressfill{position:relative;height:100%;overflow:hidden;border-radius:999px;background:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 60%,var(--dsw-alias-bg-layer-2))}
.dsh-tf-progressfill::after{content:"";position:absolute;top:0;bottom:0;left:0;width:55%;background:linear-gradient(90deg,transparent,var(--dsw-alias-brand-primary),transparent);opacity:0;transform:translateX(-130%)}
.dsh-tf-progresslabel{font-size:11px;color:var(--dsw-alias-label-secondary)}
.dsh-tf-notice{padding:8px 10px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:11px}
.dsh-tf-notice[data-tone="warn"]{border-color:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary)}
.dsh-tf-notice[data-tone="error"]{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}

/* ------------------------------------------------------------------ *
 * The diagram.
 *
 * One container holds either reading of the same tree. It is positioned so
 * the flow view's SVG edge layer can sit under the nodes, and it is the
 * region the view switcher's tabs control.
 * ------------------------------------------------------------------ */
.dsh-tf-diagram{position:relative;display:flex;flex-direction:column;gap:10px;min-width:0}

/* Tree: one row per agent, indented by depth, one rail per ancestor level. */
.dsh-tf-tree{display:flex;flex-direction:column;gap:6px;min-width:0}
.dsh-tf-treenode{display:flex;align-items:stretch;min-width:0}
.dsh-tf-rails{display:flex;flex:none;align-self:stretch}
/* The rail is a rule down the gutter; the innermost one elbows into the card. */
.dsh-tf-rail{position:relative;flex:none;width:14px}
.dsh-tf-rail::before{content:"";position:absolute;left:0;top:-6px;bottom:0;width:1px;background:var(--dsw-alias-border-l2);pointer-events:none}
.dsh-tf-rail[data-join="true"]::after{content:"";position:absolute;left:0;right:0;top:var(--dsh-tf-elbow,16px);height:1px;background:var(--dsw-alias-border-l2);pointer-events:none}
/* A last sibling's rail stops at its own elbow instead of running on. */
.dsh-tf-rail[data-last="true"]::before{bottom:auto;height:calc(var(--dsh-tf-elbow,16px) + 6px)}
.dsh-tf-nodecol{display:flex;flex-direction:column;gap:4px;flex:1;min-width:0}

/* Flow: the master, then one lane per team lead, then that lead's members. */
.dsh-tf-flow{position:relative;display:flex;flex-direction:column;gap:14px;min-width:0}
/* The edge layer: measured, orthogonal, and never a pointer target. */
.dsh-tf-edges{position:absolute;left:0;top:0;right:0;bottom:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:0}
.dsh-tf-edge{fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke:var(--dsw-alias-border-l2)}
.dsh-tf-edge[data-state="running"]{stroke:var(--dsw-alias-brand-primary)}
.dsh-tf-edge[data-state="done"]{stroke:var(--dsw-alias-state-success-primary)}
.dsh-tf-edge[data-state="failed"]{stroke:var(--dsw-alias-state-error-primary)}
.dsh-tf-edge[data-state="idle"]{stroke:var(--dsw-alias-border-l2)}
/* The flow overlay rides on top of a running edge; see the motion block. */
.dsh-tf-edgeflow{fill:none;stroke-width:2.5;stroke-linecap:round;stroke:var(--dsw-alias-brand-primary);opacity:.6}
.dsh-tf-flowroot{position:relative;z-index:1;display:flex;justify-content:center}
.dsh-tf-flowroot>.dsh-tf-flownode{flex:0 1 300px;max-width:100%}
.dsh-tf-lanes{position:relative;z-index:1;display:flex;flex-wrap:wrap;align-items:flex-start;gap:12px}
.dsh-tf-lane{display:flex;flex-direction:column;gap:10px;flex:1 1 190px;min-width:170px;max-width:300px;padding:8px;border-radius:12px;border:1px dashed var(--dsw-alias-border-l1)}
.dsh-tf-flownode{display:flex;flex-direction:column;gap:4px;min-width:0;width:100%}

/* Weight by level: the master is the largest card, leads are medium, and
   members are compact rows. Depth is never carried by indentation alone. */
.dsh-tf-node[data-rank="root"]{--dsh-tf-elbow:16px}
.dsh-tf-node[data-rank="lead"]{--dsh-tf-elbow:16px}
.dsh-tf-node[data-rank="member"]{--dsh-tf-elbow:13px}
.dsh-tf-node[data-rank="root"] .dsh-tf-card{padding:12px 13px;border-radius:12px;border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2)}
.dsh-tf-node[data-rank="root"] .dsh-tf-card::before{opacity:1;transform:none}
.dsh-tf-node[data-rank="root"] .dsh-tf-name{font-size:14px;font-weight:700}
.dsh-tf-node[data-rank="root"] .dsh-tf-role{background:transparent;border:1px solid var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.dsh-tf-node[data-rank="root"] .dsh-tf-dot{width:10px;height:10px;margin-top:4px}
.dsh-tf-node[data-rank="lead"] .dsh-tf-card{padding:9px 11px}
.dsh-tf-node[data-rank="lead"] .dsh-tf-name{font-size:12.5px}
.dsh-tf-node[data-rank="member"] .dsh-tf-card{padding:5px 8px;border-radius:8px}
.dsh-tf-node[data-rank="member"] .dsh-tf-name{font-size:11.5px}
.dsh-tf-node[data-rank="member"] .dsh-tf-role{font-size:9px;line-height:14px;padding:0 5px}
.dsh-tf-node[data-rank="member"] .dsh-tf-activity{font-size:11px}
.dsh-tf-node[data-rank="member"] .dsh-tf-dot{width:7px;height:7px;margin-top:4px}
.dsh-tf-node[data-rank="member"] .dsh-tf-tasks{padding:4px 6px 4px 14px;margin-left:2px}

.dsh-tf-card{position:relative;display:flex;align-items:flex-start;gap:8px;width:100%;padding:8px 10px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:inherit;font:inherit;text-align:left;cursor:pointer}
/* Left accent bar: grows in on hover and keyboard focus. */
.dsh-tf-card::before{content:"";position:absolute;left:2px;top:8px;bottom:8px;width:3px;border-radius:2px;background:var(--dsw-alias-brand-primary);opacity:0;transform:scaleY(.35);transform-origin:center;pointer-events:none}
.dsh-tf-card:hover,.dsh-tf-card:focus-visible{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);transform:translateY(-1px)}
.dsh-tf-card:hover::before,.dsh-tf-card:focus-visible::before{opacity:1;transform:scaleY(1)}
.dsh-tf-card:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.dsh-tf-card[data-static="true"]{cursor:default}
.dsh-tf-card[data-static="true"]:hover,.dsh-tf-card[data-static="true"]:focus-visible{border-color:var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);transform:none}
.dsh-tf-card[data-static="true"]::before{display:none}
/* An external agent has no local Session: dashed outline, and not clickable. */
.dsh-tf-card[data-external="true"]{border-style:dashed;background:transparent}
.dsh-tf-cardbody{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.dsh-tf-nameline{display:flex;align-items:center;gap:6px;min-width:0}
.dsh-tf-name{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* The level badge states the depth relationship in words as well as rails. */
.dsh-tf-level{flex:none;align-self:center;min-width:22px;padding:0 4px;border-radius:5px;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);font-size:10px;line-height:15px;text-align:center;font-variant-numeric:tabular-nums}
.dsh-tf-role{flex:none;padding:0 6px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:10px;line-height:16px}
.dsh-tf-metaline{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.dsh-tf-status[data-status="running"]{color:var(--dsw-alias-brand-primary)}
.dsh-tf-status[data-status="done"]{color:var(--dsw-alias-state-success-primary)}
.dsh-tf-status[data-status="failed"]{color:var(--dsw-alias-state-error-primary)}
.dsh-tf-status[data-status="idle"]{color:var(--dsw-alias-state-idle-primary)}
.dsh-tf-current{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;color:var(--dsw-alias-label-secondary)}
.dsh-tf-activity{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.dsh-tf-dot{position:relative;flex:none;width:8px;height:8px;margin-top:5px;border-radius:50%;background:var(--dsw-alias-state-idle-primary)}
.dsh-tf-dot[data-status="running"]{background:var(--dsw-alias-brand-primary)}
.dsh-tf-dot[data-status="done"]{background:var(--dsw-alias-state-success-primary)}
.dsh-tf-dot[data-status="failed"]{background:var(--dsw-alias-state-error-primary)}
/* A static warning ring marks a failed agent; it never moves. */
.dsh-tf-dot[data-status="failed"]::before{content:"";position:absolute;inset:-3px;border-radius:50%;border:1px solid var(--dsw-alias-state-warn-primary);opacity:.55;pointer-events:none}
.dsh-tf-tasks{display:flex;flex-direction:column;gap:3px;padding:6px 8px 6px 18px;border-left:2px solid var(--dsw-alias-border-l1);margin-left:3px}
.dsh-tf-taskshead{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:var(--dsw-alias-label-secondary)}
.dsh-tf-tasklist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px}
.dsh-tf-task{display:flex;align-items:center;gap:6px;min-width:0;font-size:11px}
.dsh-tf-taskdot{flex:none;width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-idle-primary)}
.dsh-tf-taskdot[data-status="completed"]{background:var(--dsw-alias-state-success-primary)}
.dsh-tf-taskdot[data-status="inProgress"]{background:var(--dsw-alias-brand-primary)}
.dsh-tf-taskdot[data-status="blocked"]{background:var(--dsw-alias-state-warn-primary)}
.dsh-tf-tasksubject{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-tf-taskstatus{flex:none;color:var(--dsw-alias-label-secondary);font-size:10px}
.dsh-tf-more{font-size:10px;color:var(--dsw-alias-label-secondary)}
.dsh-tf-empty{display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:10px;border:1px dashed var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1)}
.dsh-tf-emptytitle{margin:0;font-weight:600}
.dsh-tf-emptybody{margin:0;color:var(--dsw-alias-label-secondary)}
.dsh-tf-emptylist{margin:0;padding-left:18px;color:var(--dsw-alias-label-secondary)}

/* ------------------------------------------------------------------ *
 * Roster.
 *
 * A reference surface rather than a live monitor: it renders the shipped
 * catalog whether or not anything is running, so it never needs an empty
 * state of its own. One hue per team is carried in --dsh-tf-team, which
 * JavaScript resolves to rgba() from the roster palette and sets inline, so
 * no colour in this block is a literal. Surfaces stay quiet: one border, no
 * shadow, and the only accent is the team's own edge on the left.
 * ------------------------------------------------------------------ */
.dsh-tf-roster{display:flex;flex-direction:column;gap:15px;min-width:0}
.dsh-tf-rosterhead{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 7px;margin:0;font-size:11px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
.dsh-tf-rosterhead b{font-weight:600;color:var(--dsw-alias-label-primary)}
.dsh-tf-rsep{opacity:.6}
.dsh-tf-rteams{display:flex;flex-direction:column;gap:15px;min-width:0}
.dsh-tf-rroot{display:flex;flex-direction:column;gap:6px;min-width:0}
.dsh-tf-rteam{display:flex;flex-direction:column;gap:6px;min-width:0}
.dsh-tf-rcard{display:flex;align-items:flex-start;gap:10px;min-width:0;padding:9px 12px 10px 11px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);border-left:2px solid var(--dsh-tf-team,var(--dsw-alias-border-l2));background:var(--dsw-alias-bg-layer-1)}
.dsh-tf-rcard[data-kind="lead"]{padding:11px 13px 12px 12px;border-left-width:3px;background:var(--dsw-alias-bg-layer-2)}
.dsh-tf-rcard[data-kind="master"]{padding:14px 15px 15px 14px;border-left-width:3px;border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2)}
/* Members sit beneath their lead, indented and ruled off from it. */
.dsh-tf-rmembers{list-style:none;margin:0 0 0 4px;padding:2px 0 0 13px;display:flex;flex-direction:column;gap:6px;border-left:1px solid var(--dsw-alias-border-l1)}
.dsh-tf-rmember{margin:0;display:flex;min-width:0}
/* The avatar tile: a neutral monogram tile, not an emoji or team-colour badge. */
.dsh-tf-avatar{flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;border:1px solid transparent;background:var(--dsw-alias-bg-layer-2);line-height:1}
.dsh-tf-avatarglyph{font-size:15px;line-height:1}
.dsh-tf-rbody{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.dsh-tf-rnameline{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap}
.dsh-tf-rname{font-weight:600;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-tf-rcard[data-kind="lead"] .dsh-tf-rname{font-size:12.5px}
.dsh-tf-rcard[data-kind="master"] .dsh-tf-rname{font-size:14px;font-weight:700}
.dsh-tf-rrefresh{margin-left:auto;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:10px;padding:3px 7px;border-radius:4px;cursor:pointer}.dsh-tf-rrefresh:hover,.dsh-tf-rrefresh:focus-visible{border-color:var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary)}
.dsh-tf-rkind{flex:none;padding:0 6px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);font-size:9.5px;line-height:15px;letter-spacing:.05em;text-transform:uppercase}
/* Live: the same dot and status colours the diagram already uses. */
.dsh-tf-rlive{margin-left:auto;display:inline-flex;align-items:center;gap:5px;flex:none;font-size:10.5px}
.dsh-tf-rlive .dsh-tf-dot{margin-top:0;width:7px;height:7px}
.dsh-tf-rdur{color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.dsh-tf-rvibe{margin:0;font-size:11.5px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
.dsh-tf-rcard[data-kind="member"] .dsh-tf-rvibe{font-size:11px}
.dsh-tf-rmeta{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:10.5px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
.dsh-tf-rmetaitem{display:inline-flex;align-items:baseline;gap:4px;min-width:0}
.dsh-tf-rtools,.dsh-tf-rspawns{overflow-wrap:anywhere}
.dsh-tf-rkey{opacity:.8}

/* ------------------------------------------------------------------ *
 * Roster density.
 *
 * A live agent keeps the full card. Every other agent collapses to one row:
 * avatar, name, kind and a single line of its vibe, and that row is the
 * button that expands it. The expansion state belongs to the row, so opening
 * one agent never moves another, and a live card is never collapsed.
 * ------------------------------------------------------------------ */
.dsh-tf-rentry{display:flex;flex-direction:column;gap:6px;min-width:0}
.dsh-tf-rfacts{display:flex;flex-direction:column;gap:3px;min-width:0}
.dsh-tf-rrow{display:flex;align-items:center;gap:8px;width:100%;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid var(--dsw-alias-border-l1);border-left:2px solid var(--dsh-tf-team,var(--dsw-alias-border-l2));background:var(--dsw-alias-bg-layer-1);color:inherit;font:inherit;text-align:left;cursor:pointer}
.dsh-tf-rrow:hover,.dsh-tf-rrow:focus-visible{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2)}
.dsh-tf-rrow:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.dsh-tf-rrow .dsh-tf-avatar{width:22px;height:22px;border-radius:6px}
.dsh-tf-rrow .dsh-tf-avatarglyph{font-size:12px}
.dsh-tf-rrownames{display:inline-flex;align-items:center;gap:6px;flex:none;min-width:0}
.dsh-tf-rrowvibe{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;color:var(--dsw-alias-label-secondary)}
.dsh-tf-rchev{flex:none;font-size:9px;line-height:1;color:var(--dsw-alias-label-secondary)}
/* Open: the row keeps its identity, and the facts appear beneath it. */
.dsh-tf-rentry[data-open="true"] .dsh-tf-rrowvibe{display:none}
/* The live card's own Details control, so the detail area is reachable by
   keyboard as well as by hover. */
.dsh-tf-rdet{flex:none;appearance:none;margin:0;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:9.5px;line-height:15px;padding:0 6px;cursor:pointer}
.dsh-tf-rdet:hover,.dsh-tf-rdet:focus-visible{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-brand-primary)}
.dsh-tf-rdet:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}

/* Cost and duration. Hidden until the card is hovered, its Details button is
   pressed, or a compact row is expanded, so the roster stays quiet. */
.dsh-tf-rdetail{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:10.5px;line-height:1.5;color:var(--dsw-alias-label-secondary);opacity:0;max-height:0;overflow:hidden}
.dsh-tf-rcard:hover .dsh-tf-rdetail,.dsh-tf-rcard[data-open="true"] .dsh-tf-rdetail,.dsh-tf-rentry[data-open="true"] .dsh-tf-rdetail{opacity:1;max-height:140px}
.dsh-tf-rtok{color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.dsh-tf-rnote{color:var(--dsw-alias-label-secondary);font-style:italic}

/* ------------------------------------------------------------------ *
 * Coordination.
 *
 * Three stacked readings of how the team works: who messaged whom, what
 * reached the master, and which tasks are interfaces between workstreams.
 * The third is always a diagram, never a list.
 * ------------------------------------------------------------------ */
.dsh-tf-coord{display:flex;flex-direction:column;gap:16px;min-width:0}
.dsh-tf-csec{display:flex;flex-direction:column;gap:7px;min-width:0}
.dsh-tf-ctitle{margin:0;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--dsw-alias-label-secondary)}
.dsh-tf-cnote{margin:0;font-size:10.5px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
.dsh-tf-clist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px;min-width:0}
/* One peer-message row: from, arrow, to, count, most recent time. */
.dsh-tf-crow{display:flex;align-items:center;gap:8px;min-width:0;padding:4px 8px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
/* The master's row, when it carries most of the traffic: the one fact this
   surface exists to make visible at a glance. */
.dsh-tf-crow[data-dominant="true"]{border-color:var(--dsw-alias-state-warn-primary);background:var(--dsw-alias-bg-layer-2)}
.dsh-tf-cpath{display:inline-flex;align-items:baseline;gap:5px;min-width:0;flex:1}
.dsh-tf-cfrom,.dsh-tf-cto{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px}
.dsh-tf-cfrom{font-weight:600}
.dsh-tf-cto{color:var(--dsw-alias-label-secondary)}
.dsh-tf-carrow{flex:none;font-size:10px;color:var(--dsw-alias-label-secondary)}
.dsh-tf-cflag{flex:none;padding:0 5px;border-radius:999px;border:1px solid var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary);font-size:9.5px;line-height:14px;letter-spacing:.05em;text-transform:uppercase}
.dsh-tf-cnum{flex:none;min-width:22px;text-align:right;font-size:11.5px;font-variant-numeric:tabular-nums}
.dsh-tf-ctime{flex:none;font-size:10.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
/* One escalation: who sent it, what it said, and when. */
.dsh-tf-cesc{display:flex;flex-direction:column;gap:2px;min-width:0;padding:5px 8px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);border-left:2px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1)}
.dsh-tf-cescol{display:flex;align-items:baseline;gap:6px;min-width:0}
.dsh-tf-cescfrom{font-size:11.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-tf-cesctext{margin:0;font-size:11px;line-height:1.5;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
/* The contract graph: HTML nodes over a measured SVG edge layer, exactly as
   the flow view draws its tree. */
.dsh-tf-cgraph{position:relative;display:flex;flex-direction:column;gap:12px;min-width:0}
.dsh-tf-clevel{position:relative;z-index:1;display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
.dsh-tf-cnode{position:relative;box-sizing:border-box;display:flex;align-items:center;gap:6px;width:150px;min-height:44px;padding:5px 7px;border-radius:9px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
/* An interface: a task other work waits on, or whose own text names one. */
.dsh-tf-cnode[data-contract="true"]{border:3px double var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2)}
.dsh-tf-cnodebody{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}
.dsh-tf-cnodetitle{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;font-weight:600}
.dsh-tf-cnodeowner{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;color:var(--dsw-alias-label-secondary)}
/* The same status colours the task strip and the diagram already use. */
.dsh-tf-cnode-dot{flex:none;width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-idle-primary)}
.dsh-tf-cnode-dot[data-status="completed"]{background:var(--dsw-alias-state-success-primary)}
.dsh-tf-cnode-dot[data-status="inProgress"]{background:var(--dsw-alias-brand-primary)}
.dsh-tf-cnode-dot[data-status="blocked"]{background:var(--dsw-alias-state-warn-primary)}

/* ------------------------------------------------------------------ *
 * Motion.
 *
 * Every animated rule and every @keyframes lives inside the reduced-motion
 * guard below, so a reader who asks for less motion gets the same diagram
 * with the same information, just static. Nothing here changes what is
 * rendered, and nothing here changes an edge's colour or a node's position.
 * ------------------------------------------------------------------ */
@media (prefers-reduced-motion: no-preference){

  /* 1. Running indicator: an expanding halo plus a slower breathing glow. */
  .dsh-tf-dot[data-status="running"]::after{content:"";position:absolute;inset:-2px;border-radius:50%;background:var(--dsw-alias-brand-primary);opacity:0;pointer-events:none;animation:dsh-tf-halo-pulse 1.8s ease-out infinite,dsh-tf-halo-breathe 3.6s ease-in-out infinite}
  @keyframes dsh-tf-halo-pulse{0%{transform:scale(.7);opacity:.5}70%{transform:scale(2.2);opacity:0}100%{transform:scale(2.2);opacity:0}}
  @keyframes dsh-tf-halo-breathe{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--dsw-alias-brand-primary) 40%,transparent)}50%{box-shadow:0 0 6px 1px color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,transparent)}}

  /* 2. Progress: width eases when the percentage changes; a sheen sweeps
     while work is still open (data-active). */
  .dsh-tf-progressfill{transition:width .5s cubic-bezier(.22,.61,.36,1)}
  .dsh-tf-progressfill[data-active="true"]::after{opacity:.6;animation:dsh-tf-sheen 1.6s ease-in-out infinite}
  @keyframes dsh-tf-sheen{from{transform:translateX(-130%)}to{transform:translateX(300%)}}

  /* 3. Nodes rise into place; the inline delay staggers by depth, then by
     the node's position among its siblings. */
  .dsh-tf-node{animation:dsh-tf-rise .34s cubic-bezier(.22,.61,.36,1) both}
  @keyframes dsh-tf-rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}

  /* 4. Edges draw in from the parent to the child. The pathLength="1"
     attribute normalises the dash to the whole path, so no length is
     measured and no geometry is hardcoded. */
  .dsh-tf-edge{stroke-dasharray:1;stroke-dashoffset:1;animation:dsh-tf-edge-draw .42s cubic-bezier(.22,.61,.36,1) both}
  @keyframes dsh-tf-edge-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}

  /* 5. Only an edge leading to a running agent keeps moving, and only as a
     dash flowing along the elbow towards the child. */
  .dsh-tf-edgeflow{stroke-dasharray:3 9;animation:dsh-tf-edge-flow 1s linear infinite}
  @keyframes dsh-tf-edge-flow{from{stroke-dashoffset:0}to{stroke-dashoffset:-24}}

  /* 6. Card and switcher transitions. The hover/focus state change itself
     is outside the guard. */
  .dsh-tf-card{transition:transform .16s ease,background-color .16s ease,border-color .16s ease,box-shadow .16s ease}
  .dsh-tf-card::before{transition:transform .22s cubic-bezier(.22,.61,.36,1),opacity .22s ease}
  .dsh-tf-view{transition:background-color .16s ease,color .16s ease}

  /* 7. Live activity shimmer. The base colour is unchanged: the gradient is
     mostly the same text colour and only a narrow band blends in the brand
     accent, so the base contrast is preserved. Skipped outright where
     background-clip:text is unavailable, so the text never goes invisible. */
  @supports ((background-clip:text) or (-webkit-background-clip:text)){
    .dsh-tf-activity[data-live="true"]{
      color:transparent;
      /* Fallback without color-mix(): a browser that drops the second line
         still paints a gradient, so the text can never go invisible. */
      background-image:linear-gradient(100deg,var(--dsw-alias-label-primary) 0%,var(--dsw-alias-label-primary) 42%,var(--dsw-alias-brand-primary) 50%,var(--dsw-alias-label-primary) 58%,var(--dsw-alias-label-primary) 100%);
      background-image:linear-gradient(100deg,var(--dsw-alias-label-primary) 0%,var(--dsw-alias-label-primary) 38%,color-mix(in srgb,var(--dsw-alias-label-primary) 70%,var(--dsw-alias-brand-primary)) 50%,var(--dsw-alias-label-primary) 62%,var(--dsw-alias-label-primary) 100%);
      background-size:250% 100%;
      background-repeat:no-repeat;
      -webkit-background-clip:text;
      background-clip:text;
      animation:dsh-tf-shimmer 2.4s linear infinite;
    }
    @keyframes dsh-tf-shimmer{from{background-position:190% 0}to{background-position:-90% 0}}
  }

  /* 8. Roster cards reuse the diagram's rise, staggered by position. The
     keyframes are the ones above, so nothing new is introduced. */
  .dsh-tf-rcard{animation:dsh-tf-rise .3s cubic-bezier(.22,.61,.36,1) both}

  /* 9. The roster's detail area eases open. The reveal itself is the hover,
     the Details button or the row's expansion, all of which are outside the
     guard; only the interpolation lives here. */
  .dsh-tf-rdetail{transition:opacity .18s ease,max-height .18s ease}
}

/* Reduced motion: the same diagram, no movement at all. */
@media (prefers-reduced-motion: reduce){
  .dsh-tf-card:hover,.dsh-tf-card:focus-visible{transform:none}
  /* Without the dash flow the overlay would be a static second line, so the
     edge is left as the single plain rule the base styles already draw. */
  .dsh-tf-edgeflow{display:none}
}

/* Forced colours would drop the gradient and leave the text transparent. */
@media (forced-colors:active){
  .dsh-tf-activity[data-live="true"]{color:var(--dsw-alias-label-primary);background-image:none;-webkit-background-clip:border-box;background-clip:border-box}
}
/* Quiet black system: elevation comes from token steps, never shadows. */
.dsh-tf{
  --dsw-alias-bg-base:black;
  --dsw-alias-bg-layer-1:color-mix(in srgb,black 96%,white);
  --dsw-alias-bg-layer-2:color-mix(in srgb,black 92%,white);
  --dsw-alias-bg-layer-3:color-mix(in srgb,black 88%,white);
  --dsw-alias-border-l1:rgba(255,255,255,.06);
  --dsw-alias-border-l2:rgba(255,255,255,.1);
  background:var(--dsw-alias-bg-base);
  font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  letter-spacing:0;
}
.dsh-tf-title{font-size:14px;font-weight:600;letter-spacing:-.035em}
.dsh-tf{--dsw-alias-brand-primary:rgb(181 158 124)}
.dsh-tf-rcard,.dsh-tf-rrow{border-left-color:var(--dsw-alias-brand-primary)}
.dsh-tf *,.dsh-tf *::before,.dsh-tf *::after{background-image:none!important;box-shadow:none!important;text-shadow:none!important;filter:none!important;backdrop-filter:none!important;animation:none!important}
.dsh-tf .dsh-tf-dot,.dsh-tf .dsh-tf-taskdot,.dsh-tf .dsh-tf-cnode-dot{border-radius:50%!important}
.dsh-tf .dsh-tf-progressbar,.dsh-tf .dsh-tf-progressfill{border-radius:2px!important}
.dsh-tf-views,.dsh-tf-chip,.dsh-tf-notice,.dsh-tf-card,.dsh-tf-lane,
.dsh-tf-rcard,.dsh-tf-rrow,.dsh-tf-rdet,.dsh-tf-crow,.dsh-tf-cesc,
.dsh-tf-cnode,.dsh-tf-empty,.dsh-tf-auditrow{border-radius:4px!important}
.dsh-tf-views{background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l1)}
.dsh-tf-view{border-radius:3px}
.dsh-tf-view[data-selected="true"]{box-shadow:none;background:var(--dsw-alias-bg-layer-2)}
.dsh-tf-chip{background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l1)}
.dsh-tf-card,.dsh-tf-rcard,.dsh-tf-rrow,.dsh-tf-crow,.dsh-tf-cesc,.dsh-tf-cnode{background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l1)}
.dsh-tf-node[data-rank="root"] .dsh-tf-card,.dsh-tf-rcard[data-kind="lead"],.dsh-tf-rcard[data-kind="master"],.dsh-tf-crow[data-dominant="true"],.dsh-tf-cnode[data-contract="true"]{background:var(--dsw-alias-bg-layer-2)}
.dsh-tf-role,.dsh-tf-rkind,.dsh-tf-cflag,.dsh-tf-level{border-radius:3px}
.dsh-tf-avatar,.dsh-tf-rrow .dsh-tf-avatar{border-radius:4px}
.dsh-tf-dot,.dsh-tf-taskdot,.dsh-tf-cnode-dot{border-radius:50%}
.dsh-tf-progressbar,.dsh-tf-progressfill{border-radius:2px}
.dsh-tf-progressfill{background:var(--dsw-alias-brand-primary)}
.dsh-tf-progressfill::after,.dsh-tf-dot[data-status="running"]::after,.dsh-tf-edgeflow{display:none!important}
.dsh-tf-activity[data-live="true"]{color:var(--dsw-alias-label-primary);background:none!important;animation:none!important}
.dsh-tf-card,.dsh-tf-card::before,.dsh-tf-view,.dsh-tf-rdetail,.dsh-tf-rcard,.dsh-tf-node,.dsh-tf-edge,.dsh-tf-edgeflow,.dsh-tf-dot::after{animation:none!important;box-shadow:none!important;text-shadow:none!important;filter:none!important;backdrop-filter:none!important}
.dsh-tf-card:hover,.dsh-tf-card:focus-visible{transform:none}
.dsh-tf-card::before{display:none}
.dsh-tf-edge{stroke-width:1}
.dsh-tf-edge[data-state="running"]{stroke:var(--dsw-alias-brand-primary)}
.dsh-tf-auditlist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
.dsh-tf-auditrow{display:flex;flex-direction:column;gap:4px;padding:8px 10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.dsh-tf-audithead{display:flex;align-items:center;gap:8px;min-width:0}
.dsh-tf-auditactor{flex:none;font-size:10px;color:var(--dsw-alias-label-secondary)}
.dsh-tf-auditname{min-width:0;flex:1;font-size:11px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-tf-auditstate{flex:none;font-size:10px;color:var(--dsw-alias-label-secondary)}
.dsh-tf-auditstate[data-state="approved"],.dsh-tf-auditstate[data-state="completed"]{color:var(--dsw-alias-state-success-primary)}
.dsh-tf-auditstate[data-state="rejected"],.dsh-tf-auditstate[data-state="failed"],.dsh-tf-auditstate[data-state="unavailable"]{color:var(--dsw-alias-state-error-primary)}
.dsh-tf-auditdetail{margin:0;font-size:11px;line-height:1.45;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
@media (prefers-reduced-motion:no-preference){
  .dsh-tf-card,.dsh-tf-view,.dsh-tf-rrow{transition:background-color 140ms ease,border-color 140ms ease,color 140ms ease}
}`;

/** English dictionary; every visible string in the panel comes from here. */
var en={
  "tab.title":"Team flow",
  "tab.description":"Live view of the master agent and its team",
  "command.label":"Team flow",
  "command.description":"Open the live team panel in the right sidebar",
  "summary.teams":"{active} of {count} teams active",
  "summary.tasks":"{done} of {total} tasks done",
  "summary.progress":"{done} / {total} tasks completed",
  "summary.agents":"{count} agents",
  "summary.running":"{count} running",
  "summary.depth":"deepest level L{depth}",
  "view.tree":"Tree",
  "view.flow":"Flow",
  "view.roster":"Roster",
  "view.coord":"Coordination",
  "view.aria":"Diagram view",
  "roster.aria":"Agent roster",
  "roster.summary":"{teams} teams · {members} members",
  "roster.live":"{live} live now",
  "roster.refresh":"Refresh",
  "roster.kind.master":"Master",
  "roster.kind.lead":"Lead",
  "roster.kind.member":"Member",
  "roster.tools":"Tools",
  "roster.spawns":"Spawns",
  "roster.details":"Details",
  "roster.details.hide":"Hide",
  "roster.duration":"Duration",
  "roster.duration.none":"not tracked",
  "roster.tokens.value":"{count} tokens",
  "roster.tokens.none":"token cost not tracked",
  "roster.tokens.detail":"input {input} · output {output} · cache read {read} · cache write {write}",
  "roster.expand":"Expand {name}",
  "roster.collapse":"Collapse {name}",
  "coord.flow.title":"Peer messages",
  "coord.flow.empty":"No messages between agents yet.",
  "coord.flow.note":"Counted from live session traffic while this panel has been open.",
  "coord.flow.flag":"master",
  "coord.flow.allMaster":"Every message targets the master.",
  "coord.flow.mostMaster":"Most messages target the master.",
  "coord.esc.title":"Escalations to the master",
  "coord.esc.empty":"Nothing has reached the master yet.",
  "coord.esc.more":"showing {count} of {total}",
  "coord.graph.title":"Contract graph",
  "coord.graph.empty":"No tasks on the shared board yet.",
  "coord.graph.more":"{hidden} more task(s) hidden; showing the first {shown}.",
  "coord.graph.interface":"interface",
    "audit.title":"Action audit",
  "audit.empty":"No tool or approval events in the current session history.",
  "audit.note":"Reconstructed from persisted DSH session events. Approval grants apply once.",
  "audit.state.running":"Running",
  "audit.state.completed":"Completed",
  "audit.state.failed":"Failed",
  "audit.state.awaiting":"Awaiting approval",
  "audit.state.approved":"Approved once",
  "audit.state.rejected":"Rejected",
  "audit.state.cancelled":"Cancelled",
  "audit.state.unavailable":"Approval unavailable",
  "audit.returned":"Returned",
"level.badge":"L{level}",
  "root.name":"Master",
  "root.role":"Lead session",
  "role.continuable":"Agent",
  "role.oneShot":"One-shot task",
  "role.external":"External",
  "role.unknown":"Unknown",
  "role.master":"Master orchestrator",
  "role.teamResearch":"Research team",
  "role.teamEngineering":"Engineering team",
  "role.teamAnalysis":"Analysis team",
  "role.teamDesign":"Design team",
  "role.teamQa":"QA team",
  "role.teamDocs":"Documentation team",
  "activity.thinking":"thinking",
  "activity.last":"last",
  "activity.failed":"failed",
  "status.running":"Running",
  "status.idle":"Idle",
  "status.done":"Done",
  "status.failed":"Failed",
  "status.pending":"Pending",
  "status.inProgress":"In progress",
  "status.completed":"Completed",
  "status.blocked":"Blocked",
  "tasks.title":"Shared tasks",
  "tasks.more":"+{count} more",
  "teams.off":"Agent Teams is off for this session. Turn it on in the composer's model menu to share tasks across agents.",
  "teams.disabled":"Agent Teams mode is off for this session, so no shared task board is published.",
  "teams.failure":"The shared task board could not be read: {message}",
  "empty.title":"No team activity yet",
  "empty.body":"This session has no subagents, so there is no team to show.",
  "empty.step1":"Start the session with the Master Orchestrator preset.",
  "empty.step2":"Enable Agent Teams in the composer's model menu, then ask the lead to delegate.",
  "open.aria":"Open {name}",
  "open.ariaLevel":"Open {name}, level {level}",
  "duration.days":"{days}d {hours}h",
  "duration.hours":"{hours}h {minutes}m",
  "duration.minutes":"{minutes}m {seconds}s",
  "duration.seconds":"{seconds}s"
};

/** Chinese dictionary, keyed exactly like the English one. */
var zh={
  "tab.title":"团队动态",
  "tab.description":"主代理与其团队的实时视图",
  "command.label":"团队动态",
  "command.description":"在右侧边栏打开实时团队面板",
  "summary.teams":"{count} 个团队中 {active} 个运行中",
  "summary.tasks":"{total} 个任务中已完成 {done} 个",
  "summary.progress":"已完成 {done} / {total} 个任务",
  "summary.agents":"{count} 个代理",
  "summary.running":"{count} 个运行中",
  "summary.depth":"最深 L{depth} 层",
  "view.tree":"树状",
  "view.flow":"流程",
  "view.roster":"名册",
  "view.coord":"协作",
  "view.aria":"图表视图",
  "roster.aria":"代理名册",
  "roster.summary":"{teams} 个团队 · {members} 名成员",
  "roster.live":"{live} 个运行中",
  "roster.refresh":"Refresh",
  "roster.kind.master":"主控",
  "roster.kind.lead":"负责人",
  "roster.kind.member":"成员",
  "roster.tools":"工具",
  "roster.spawns":"可派发",
  "roster.details":"详情",
  "roster.details.hide":"收起",
  "roster.duration":"耗时",
  "roster.duration.none":"未记录",
  "roster.tokens.value":"{count} 个 token",
  "roster.tokens.none":"未跟踪 token 成本",
  "roster.tokens.detail":"输入 {input} · 输出 {output} · 缓存读 {read} · 缓存写 {write}",
  "roster.expand":"展开 {name}",
  "roster.collapse":"收起 {name}",
  "coord.flow.title":"代理间消息",
  "coord.flow.empty":"代理之间还没有消息。",
  "coord.flow.note":"统计自本面板打开期间的实时会话流量。",
  "coord.flow.flag":"主控",
  "coord.flow.allMaster":"所有消息都发往主控。",
  "coord.flow.mostMaster":"大多数消息发往主控。",
  "coord.esc.title":"上报主控",
  "coord.esc.empty":"还没有内容到达主控。",
  "coord.esc.more":"显示 {total} 条中的 {count} 条",
  "coord.graph.title":"契约图",
  "coord.graph.empty":"共享任务板上还没有任务。",
  "coord.graph.more":"另有 {hidden} 个任务未显示；仅显示前 {shown} 个。",
  "coord.graph.interface":"接口",
    "audit.title":"\u64cd\u4f5c\u5ba1\u8ba1",
  "audit.empty":"\u5f53\u524d\u4f1a\u8bdd\u5386\u53f2\u4e2d\u6ca1\u6709\u5de5\u5177\u6216\u5ba1\u6279\u4e8b\u4ef6\u3002",
  "audit.note":"\u6839\u636e DSH \u6301\u4e45\u5316\u4f1a\u8bdd\u4e8b\u4ef6\u91cd\u5efa\u3002\u5ba1\u6279\u4ec5\u5bf9\u5f53\u524d\u64cd\u4f5c\u751f\u6548\u4e00\u6b21\u3002",
  "audit.state.running":"\u8fd0\u884c\u4e2d",
  "audit.state.completed":"\u5df2\u5b8c\u6210",
  "audit.state.failed":"\u5931\u8d25",
  "audit.state.awaiting":"\u7b49\u5f85\u5ba1\u6279",
  "audit.state.approved":"\u5df2\u6279\u51c6\u4e00\u6b21",
  "audit.state.rejected":"\u5df2\u62d2\u7edd",
  "audit.state.cancelled":"\u5df2\u53d6\u6d88",
  "audit.state.unavailable":"\u5ba1\u6279\u4e0d\u53ef\u7528",
  "audit.returned":"\u8fd4\u56de\u7ed3\u679c",
"level.badge":"L{level}",
  "root.name":"主控",
  "root.role":"主会话",
  "role.continuable":"代理",
  "role.oneShot":"一次性任务",
  "role.external":"外部",
  "role.unknown":"未知",
  "role.master":"主控代理",
  "role.teamResearch":"研究团队",
  "role.teamEngineering":"工程团队",
  "role.teamAnalysis":"分析团队",
  "role.teamDesign":"设计团队",
  "role.teamQa":"QA 团队",
  "role.teamDocs":"文档团队",
  "activity.thinking":"思考中",
  "activity.last":"最近",
  "activity.failed":"失败",
  "status.running":"运行中",
  "status.idle":"空闲",
  "status.done":"已完成",
  "status.failed":"失败",
  "status.pending":"待处理",
  "status.inProgress":"进行中",
  "status.completed":"已完成",
  "status.blocked":"被阻塞",
  "tasks.title":"共享任务",
  "tasks.more":"还有 {count} 个",
  "teams.off":"此会话未开启 Agent Teams。在输入框的模型菜单中开启后，即可让各代理共享任务。",
  "teams.disabled":"此会话未开启 Agent Teams 模式，因此没有发布共享任务板。",
  "teams.failure":"无法读取共享任务板：{message}",
  "empty.title":"暂无团队活动",
  "empty.body":"此会话没有子代理，因此没有可展示的团队。",
  "empty.step1":"使用 Master Orchestrator 预设启动会话。",
  "empty.step2":"在输入框的模型菜单中开启 Agent Teams，然后让主控派发任务。",
  "open.aria":"打开 {name}",
  "open.ariaLevel":"打开 {name}，第 {level} 层",
  "duration.days":"{days} 天 {hours} 小时",
  "duration.hours":"{hours} 小时 {minutes} 分",
  "duration.minutes":"{minutes} 分 {seconds} 秒",
  "duration.seconds":"{seconds} 秒"
};

/* ------------------------------------------------------------------ *
 * Snapshot helpers
 * ------------------------------------------------------------------ */

function asArray(value){return Array.isArray(value)?value:[]}

/** The `values` record of one Session projection snapshot, or undefined. */
function valuesOf(snapshot){return snapshot!==undefined&&snapshot!==null&&snapshot.values!==undefined?snapshot.values:undefined}

function isNonEmptyString(value){return typeof value==="string"&&value!==""}

/**
 * One Session's own token usage, as the `tokenUsage` projection reports it.
 *
 * The four buckets are disjoint and provider-reported, so their sum is what
 * that Session's own log has consumed. It is deliberately read per Session: a
 * parent-only ledger records subagent spend as zero, because the spend lives in
 * the children's logs.
 * @param values - One Session's projection values.
 * @returns `{total,input,output,cacheRead,cacheWrite}`, or undefined when the
 *   projection carries no usage at all.
 */
function tokenUsageOf(values){
  if(values===undefined||values===null)return undefined;
  var usage=values.tokenUsage;
  if(usage===undefined||usage===null)return undefined;
  var input=typeof usage.uncachedInputTokens==="number"&&isFinite(usage.uncachedInputTokens)?usage.uncachedInputTokens:0;
  var output=typeof usage.outputTokens==="number"&&isFinite(usage.outputTokens)?usage.outputTokens:0;
  var cacheRead=typeof usage.cacheReadTokens==="number"&&isFinite(usage.cacheReadTokens)?usage.cacheReadTokens:0;
  var cacheWrite=typeof usage.cacheWriteTokens==="number"&&isFinite(usage.cacheWriteTokens)?usage.cacheWriteTokens:0;
  var total=input+output+cacheRead+cacheWrite;
  if(total<=0)return undefined;
  return {total:total,input:input,output:output,cacheRead:cacheRead,cacheWrite:cacheWrite};
}

/** A token count at a glance: exact below ten thousand, then rounded. */
function formatTokenCount(total){
  if(total>=1000000)return (Math.round(total/100000)/10)+"M";
  if(total>=10000)return Math.round(total/1000)+"k";
  if(total>=1000)return (Math.round(total/100)/10)+"k";
  return String(total);
}

/** Whether the user is composing text right now, so a reveal must not take focus. */
function userIsTyping(){
  var active=document.activeElement;
  if(active===null||active===document.body)return false;
  var tag=active.tagName;
  if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT")return true;
  return active.isContentEditable===true;
}

/**
 * The agent name unique among a row's siblings, following the shipped catalog:
 * a continuable or external entry's own `name`, then the child's identity
 * projection label, then the catalog creation label, then the Session title.
 */
function entryName(entry,identity,summary){
  if((entry.mode==="continuable"||entry.mode==="external")&&isNonEmptyString(entry.name))return entry.name;
  if(identity!==undefined&&identity!==null&&isNonEmptyString(identity.label))return identity.label;
  if(isNonEmptyString(entry.label))return entry.label;
  if(summary!==undefined&&summary!==null&&isNonEmptyString(summary.title))return summary.title;
  return entry.id;
}

/** The localized role label for one catalog entry's lifecycle mode. */
function roleKeyOf(entry){
  if(entry.mode==="continuable")return "role.continuable";
  if(entry.mode==="one-shot")return "role.oneShot";
  if(entry.mode==="external")return "role.external";
  return "role.unknown";
}

/**
 * The role shown beside an agent's name.
 *
 * The lifecycle mode ("continuable") tells the reader nothing useful, so the
 * label comes from the preset the agent was started under when that is
 * recognisable, then from the agent's own name, and only then from the mode.
 * @param entry - Catalog entry for the agent.
 * @param identity - Its subagent identity projection.
 * @param name - Its resolved display name.
 * @param t - Locale binder.
 * @returns A short role label.
 */
function roleLabelOf(entry,identity,name,t){
  var label=identity!==undefined&&identity!==null&&isNonEmptyString(identity.label)?identity.label:undefined;
  var source=label!==undefined?label:name;
  var known={
    "team-research":"role.teamResearch",
    "team-engineering":"role.teamEngineering",
    "team-analysis":"role.teamAnalysis",
    "team-design":"role.teamDesign",
    "team-qa":"role.teamQa",
    "team-docs":"role.teamDocs",
    "lead-orchestrator":"role.master"
  };
  if(isNonEmptyString(source)){
    var key=known[source];
    if(key!==undefined)return t(key);
    var lowered=source.toLowerCase();
    if(lowered.indexOf("research")!==-1)return t("role.teamResearch");
    if(lowered.indexOf("engineer")!==-1)return t("role.teamEngineering");
    if(lowered.indexOf("analysis")!==-1||lowered.indexOf("analy")!==-1)return t("role.teamAnalysis");
    if(lowered.indexOf("design")!==-1)return t("role.teamDesign");
    // "qa" must be a whole word: a test agent named "master-test" is not QA.
    if(/(^|[^a-z])qa([^a-z]|$)/.test(lowered))return t("role.teamQa");
    if(lowered.indexOf("doc")!==-1)return t("role.teamDocs");
    if(lowered.indexOf("orchestr")!==-1||lowered.indexOf("master")!==-1)return t("role.master");
  }
  return t(roleKeyOf(entry));
}

/**
 * The parent Session of one Session, by the shipped lineage rule: a held parent
 * catalog that lists it, else the Session summary's own subagent origin.
 */
function findParentId(list,id){
  var projections=list!==undefined&&list!==null&&list.projectionsBySession!==undefined?list.projectionsBySession:undefined;
  if(projections!==undefined&&projections!==null){
    var keys=Object.keys(projections);
    for(var index=0;index<keys.length;index++){
      var values=valuesOf(projections[keys[index]]);
      var catalog=values===undefined?undefined:values.subagentCatalog;
      if(Array.isArray(catalog)){
        for(var entryIndex=0;entryIndex<catalog.length;entryIndex++){
          var entry=catalog[entryIndex];
          if(entry!==undefined&&entry!==null&&entry.id===id)return keys[index];
        }
      }
    }
  }
  var summary=list!==undefined&&list!==null&&list.byId!==undefined?list.byId[id]:undefined;
  if(summary!==undefined&&summary!==null&&summary.origin==="subagent"&&isNonEmptyString(summary.parentId))return summary.parentId;
  return undefined;
}

/** Walk up the parent chain to the Team root: the only Session carrying the board. */
function resolveRootId(list,sessionId){
  var current=sessionId;
  var seen=Object.create(null);
  seen[current]=true;
  for(var depth=0;depth<64;depth++){
    var parent=findParentId(list,current);
    if(parent===undefined||seen[parent]===true)return current;
    seen[parent]=true;
    current=parent;
  }
  return current;
}

/** Exact whole-second active duration for one row, as the shipped catalog derives it. */
function activityDuration(timing,status,now){
  if(timing===undefined||timing===null)return undefined;
  if(timing.active===undefined||timing.active===null)return timing.settledMs;
  var end=status==="running"?now:timing.active.through;
  return timing.settledMs+Math.max(0,end-timing.active.since);
}

/** A compact duration with decreasing visual precision at larger scales. */
function formatDuration(ms,t){
  var totalSeconds=Math.floor(Math.max(0,ms)/1000);
  var seconds=totalSeconds%60;
  var totalMinutes=Math.floor(totalSeconds/60);
  var minutes=totalMinutes%60;
  var totalHours=Math.floor(totalMinutes/60);
  var hours=totalHours%24;
  var days=Math.floor(totalHours/24);
  if(days>0)return t("duration.days",{days:days,hours:hours});
  if(totalHours>0)return t("duration.hours",{hours:totalHours,minutes:minutes});
  if(totalMinutes>0)return t("duration.minutes",{minutes:totalMinutes,seconds:seconds});
  return t("duration.seconds",{seconds:seconds});
}

/** Whether one board task belongs to the agent named by id and display name. */
function ownerMatches(task,id,name){
  if(isNonEmptyString(task.ownerId)&&task.ownerId===id)return true;
  var ownerName=task.ownerName;
  if(!isNonEmptyString(ownerName))return false;
  if(ownerName===name)return true;
  // `ownerName` is the immutable agent path, so a nested agent reads `lead/scout`.
  return ownerName.length>name.length&&ownerName.slice(-(name.length+1))==="/"+name;
}

/** The four display states a board task can show. */
function taskDisplayStatus(task){
  if(task.status==="completed")return "completed";
  if(task.status==="in_progress")return "inProgress";
  if(Array.isArray(task.blockedBy)&&task.blockedBy.length>0)return "blocked";
  return "pending";
}

function taskView(task,t){
  var display=taskDisplayStatus(task);
  return {
    id:task.id,
    subject:isNonEmptyString(task.subject)?task.subject:task.id,
    status:task.status,
    display:display,
    statusLabel:t("status."+display)
  };
}

/* ------------------------------------------------------------------ *
 * Live activity: what each agent is doing right now.
 *
 * Each agent owns its own Session log, so one follow stream per agent folds
 * tool/call, tool/result, assistant/message and turn boundaries into a single
 * line. `remote.$stream` owns reconnection; nothing is polled.
 * ------------------------------------------------------------------ */

function emptyActivity(){
  // `messages` and `messageCounts` are the peer-message fold: the coordination
  // view reads them, and nothing else in the panel does. `messages` is bounded
  // so a long-running agent cannot grow it without limit; `messageCounts` keeps
  // the per-target totals exact even after the log has rolled.
  return {tool:undefined,args:undefined,toolState:"none",text:undefined,turnOpen:false,failed:false,updatedAt:0,messages:[],messageCounts:Object.create(null),audit:[]};
}

function shortText(text){
  var value=String(text===undefined||text===null?"":text).replace(/\s+/g," ").trim();
  return value.length>110?value.slice(0,107)+"…":value;
}

/** One message's text, collapsed to a single line and elided at `limit`. */
function excerptOf(text,limit){
  var value=String(text===undefined||text===null?"":text).replace(/\s+/g," ").trim();
  return value.length>limit?value.slice(0,limit-1)+"…":value;
}

/** A tool call's arguments as an object, whether they arrived as JSON or not. */
function parseArguments(args){
  if(typeof args==="string"){
    try{
      var parsed=JSON.parse(args);
      return parsed!==null&&typeof parsed==="object"?parsed:undefined;
    }catch(error){return undefined}
  }
  return args!==undefined&&args!==null&&typeof args==="object"?args:undefined;
}

/**
 * One `send_message` call, folded into the sender's own log.
 *
 * The target is the call's `agent` argument and the excerpt is its `message`
 * argument. A call that names no target is not a peer message and is dropped.
 * @param state - The sender's activity state, mutated in place.
 * @param event - The `tool/call` event.
 */
function recordPeerMessage(state,event){
  var data=event.data===undefined||event.data===null?{}:event.data;
  if(String(data.name===undefined||data.name===null?"":data.name).toLowerCase()!=="send_message")return;
  var parsed=parseArguments(data.arguments);
  if(parsed===undefined)return;
  if(!isNonEmptyString(parsed.agent))return;
  var to=parsed.agent.trim();
  if(to==="")return;
  var time=event.time||Date.now();
  var counts=state.messageCounts;
  var entry=counts[to];
  if(entry===undefined){entry={count:0,last:0};counts[to]=entry}
  entry.count+=1;
  if(time>entry.last)entry.last=time;
  var log=state.messages;
  log.push({to:to,text:isNonEmptyString(parsed.message)?parsed.message:"",time:time});
  if(log.length>MAX_PEER_LOG)log.splice(0,log.length-MAX_PEER_LOG);
}

function auditResultExcerpt(message){
  var outer=asArray(message===undefined||message===null?undefined:message.content);
  var result=outer.length>0&&outer[0]!==undefined&&outer[0]!==null?outer[0]:{};
  var content=result.content;
  var blocks=asArray(content);
  var text=typeof content==="string"?content:"";
  for(var i=0;i<blocks.length;i++){
    var block=blocks[i];
    if(block!==undefined&&block!==null&&block.type==="text"&&isNonEmptyString(block.text)){text=block.text;break}
  }
  if(text==="")return "";
  text=text.replace(/\b(api[_-]?key|token|password|secret|authorization)\b\s*[:=]\s*[^\s,;]+/gi,"$1=[redacted]");
  return shortText(text);
}
function recordAuditEvent(state,event){
  var type=event.type;
  var data=event.data===undefined||event.data===null?{}:event.data;
  var time=event.time||Date.now();
  var audit=state.audit;
  var message=data.message===undefined||data.message===null?{}:data.message;
  var resultBlocks=asArray(message.content);
  var resultBlock=resultBlocks.length>0&&resultBlocks[0]!==undefined&&resultBlocks[0]!==null?resultBlocks[0]:{};
  var resultCallId=message.source&&message.source.callId!==undefined?message.source.callId:resultBlock.toolCallId;
  var callId=data.callId===undefined?(resultCallId===undefined?undefined:String(resultCallId)):String(data.callId);
  if(type==="tool/call"){
    audit.push({key:"tool:"+(callId||time),kind:"tool",name:String(data.name||"tool"),detail:summarizeTool(data.name,data.arguments),state:"running",time:time,callId:callId});
  }else if(type==="tool/result"){
    var match=-1;
    for(var i=audit.length-1;i>=0;i--){if(audit[i].kind==="tool"&&callId&&audit[i].callId===callId){match=i;break}}
    if(match>=0){
      audit[match].state=data.error!==undefined&&data.error!==null||resultBlock.isError===true?"failed":"completed";
      audit[match].returned=auditResultExcerpt(message);
      audit[match].time=time;
    }
  }else if(type==="approval/asked"){
    var requestId=data.id===undefined?data.requestId:data.id;
    audit.push({key:"approval:"+String(requestId||time),kind:"approval",requestId:requestId===undefined?undefined:String(requestId),name:String(data.toolName||"Action"),detail:shortText(data.reason||"Human approval requested."),state:"awaiting",time:time});
  }else if(type==="approval/decided"){
    var decisionId=data.id===undefined?data.requestId:data.id;
    var outcome=String(data.outcome||"unavailable");
    for(var j=audit.length-1;j>=0;j--){
      if(audit[j].kind==="approval"&&((decisionId&&audit[j].requestId===String(decisionId))||(!decisionId&&audit[j].state==="awaiting"))){
        audit[j].state=outcome==="allowed-once"?"approved":outcome==="rejected"?"rejected":outcome==="cancelled"?"cancelled":"unavailable";
        audit[j].time=time;
        break;
      }
    }
  }
  if(audit.length>MAX_AUDIT)audit.splice(0,audit.length-MAX_AUDIT);
}
function applyActivityEvent(state,event){
  if(event===undefined||event===null)return;
  var type=event.type;
  var data=event.data===undefined||event.data===null?{}:event.data;
  recordAuditEvent(state,event);
  if(type==="tool/call"){
    state.tool=data.name;
    state.args=data.arguments;
    state.toolState="running";
    state.updatedAt=event.time||Date.now();
    recordPeerMessage(state,event);
    return;
  }
  if(type==="tool/result"){
    var failed=data.error!==undefined&&data.error!==null;
    state.toolState=failed?"failed":"done";
    state.failed=failed;
    state.updatedAt=event.time||Date.now();
    return;
  }
  if(type==="assistant/message"){
    var blocks=asArray(data.message===undefined||data.message===null?undefined:data.message.content);
    for(var index=0;index<blocks.length;index++){
      var block=blocks[index];
      if(block!==undefined&&block!==null&&block.type==="text"&&isNonEmptyString(block.text)){
        state.text=shortText(block.text);
        break;
      }
    }
    state.turnOpen=false;
    return;
  }
  if(type==="turn/start"){state.turnOpen=true;state.updatedAt=event.time||Date.now();return}
  if(type==="turn/end"){
    state.turnOpen=false;
    var reason=data.reason===undefined||data.reason===null?{}:data.reason;
    if(reason.kind==="error"||reason.kind==="aborted")state.failed=true;
    state.updatedAt=event.time||Date.now();
  }
}

/** A short human line for one tool call, from its name and raw arguments. */
function summarizeTool(name,args){
  var parsed={};
  try{parsed=typeof args==="string"?JSON.parse(args):(args===undefined||args===null?{}:args)}catch(error){parsed={}}
  var pick=function(){
    for(var index=0;index<arguments.length;index++){
      var key=arguments[index];
      if(isNonEmptyString(parsed[key]))return parsed[key];
    }
    return undefined;
  };
  var leaf=function(value,fallback){
    if(value===undefined)return fallback;
    var parts=String(value).split(/[\\/]/);
    return parts[parts.length-1]||fallback;
  };
  var base=String(name===undefined||name===null?"":name).toLowerCase();
  if(base==="read"||base==="view")return "Reading "+leaf(pick("file_path","path","file"),"a file");
  if(base==="write"||base==="create")return "Writing "+leaf(pick("file_path","path","file"),"a file");
  if(base==="edit"||base==="apply_patch")return "Editing "+leaf(pick("file_path","path"),"a file");
  if(base==="grep")return "Searching for "+String(pick("pattern","query")||"text");
  if(base==="glob")return "Finding "+String(pick("pattern")||"files");
  if(base==="pwsh"||base==="bash"||base==="terminal_send"){
    var command=String(pick("command","text")||"a command").split("\n")[0];
    return "Running "+(command.length>64?command.slice(0,61)+"…":command);
  }
  if(base==="web_search")return "Searching the web";
  if(base==="web_fetch")return "Fetching "+String(pick("url")||"a page");
  if(base==="subagent")return "Starting "+String(pick("name","description")||"a subagent");
  if(base.indexOf("team_task")===0)return "Updating the task board";
  if(base==="skill")return "Loading the "+String(pick("name")||"a")+" skill";
  return name===undefined||name===null?"Working":String(name);
}

function activityLine(activity,running,t){
  if(activity===undefined||activity===null)return undefined;
  if(activity.failed)return t("activity.failed");
  if(!running){
    if(activity.tool!==undefined)return t("activity.last")+": "+summarizeTool(activity.tool,activity.args);
    return undefined;
  }
  if(activity.tool!==undefined&&activity.toolState==="running")return summarizeTool(activity.tool,activity.args);
  if(isNonEmptyString(activity.text))return t("activity.thinking")+" "+activity.text;
  if(activity.toolState==="done")return t("activity.last")+": "+summarizeTool(activity.tool,activity.args);
  return t("activity.thinking");
}

/**
 * Per-agent live activity, one follow stream per Session.
 * @param remote - Client Remote transport with `$stream` and `session.follow`.
 * @returns store with `stateOf`, `revision`, `subscribe`, `ensure`, `releaseAll`.
 */
function createActivityStore(remote){
  var states=new Map();
  var stops=new Map();
  var listeners=new Set();
  var revision=0;
  var notify=function(){revision++;listeners.forEach(function(listener){listener()})};

  var watch=function(sessionId){
    var lifetime={stopped:false};
    var stream=remote.$stream({
      name:"teams-flow activity "+sessionId,
      open:function(signal){
        return remote.session.follow({
          address:{kind:"session",sessionId:sessionId},
          maxMessages:24,
          assistantStream:true
        },signal);
      },
      ended:function(){return new Error("activity stream ended")},
      carrierFailed:function(){notify()}
    });
    void (async function(){
      try{
        for await (const frame of stream){
          if(lifetime.stopped)return;
          frame.accept();
          var value=frame.value===undefined||frame.value===null?{}:frame.value;
          if(value.type==="snapshot"){
            var state=emptyActivity();
            asArray(value.records).forEach(function(record){applyActivityEvent(state,record===undefined?undefined:record.event)});
            states.set(sessionId,state);
            notify();
          }else if(value.type==="event"){
            var current=states.get(sessionId);
            if(current===undefined){current=emptyActivity();states.set(sessionId,current)}
            applyActivityEvent(current,value.event);
            notify();
          }else if(value.type==="assistant-stream"){
            var chunk=value.frame===undefined||value.frame===null?{}:value.frame;
            if(chunk.type==="chunk"){
              var delta=chunk.chunk===undefined||chunk.chunk===null?{}:chunk.chunk;
              if(delta.type==="text-delta"&&isNonEmptyString(delta.text)){
                var live=states.get(sessionId);
                if(live===undefined){live=emptyActivity();states.set(sessionId,live)}
                live.text=shortText((isNonEmptyString(live.text)&&live.text.length<160?live.text:"")+delta.text);
                live.turnOpen=true;
                notify();
              }
            }
          }
        }
      }catch(error){
        if(!lifetime.stopped)notify();
      }
    })();
    return function(){lifetime.stopped=true;void stream.dispose().catch(function(){})};
  };

  return {
    stateOf:function(id){return states.get(id)},
    revision:function(){return revision},
    subscribe:function(listener){listeners.add(listener);return function(){listeners.delete(listener)}},
    ensure:function(id){
      if(!isNonEmptyString(id)||stops.has(id))return;
      stops.set(id,watch(id));
      if(!states.has(id))states.set(id,emptyActivity());
      notify();
    },
    releaseAll:function(){stops.forEach(function(stop){stop()});stops.clear();states.clear();notify()}
  };
}

/* ------------------------------------------------------------------ *
 * The derived model: one plain object per snapshot cut
 * ------------------------------------------------------------------ */

function buildModel(list,statuses,sessionId,t,activity){
  var byId=list!==undefined&&list!==null&&list.byId!==undefined?list.byId:{};
  var projections=list!==undefined&&list!==null&&list.projectionsBySession!==undefined?list.projectionsBySession:{};
  var rootId=resolveRootId(list,sessionId);
  var rootSummary=byId[rootId];
  var rootValues=valuesOf(projections[rootId]);
  var board=rootValues===undefined?undefined:rootValues.agentTeam;
  var tasks=board!==undefined&&board!==null&&Array.isArray(board.tasks)?board.tasks:[];
  var enabled=board!==undefined&&board!==null&&board.enabled===true;
  var failure=board!==undefined&&board!==null&&isNonEmptyString(board.failure)?board.failure:undefined;

  // Pre-order walk of the held catalogs, stopping at external leaves and cycles.
  var nodes=[];
  var visited=Object.create(null);
  visited[rootId]=true;
  var walk=function(parentId,depth){
    var values=valuesOf(projections[parentId]);
    var catalog=values===undefined?[]:asArray(values.subagentCatalog);
    for(var index=0;index<catalog.length;index++){
      var entry=catalog[index];
      if(entry===undefined||entry===null||!isNonEmptyString(entry.id)||visited[entry.id]===true)continue;
      visited[entry.id]=true;
      nodes.push({entry:entry,parentId:parentId,depth:depth});
      if(entry.mode!=="external")walk(entry.id,depth+1);
    }
  };
  walk(rootId,0);

  var rootName=rootSummary!==undefined&&rootSummary!==null&&isNonEmptyString(rootSummary.title)?rootSummary.title:t("root.name");

  var teams=nodes.map(function(node){
    var entry=node.entry;
    var childValues=valuesOf(projections[entry.id]);
    var identity=childValues===undefined?null:childValues.subagent;
    var timing=childValues===undefined?undefined:childValues.subagentTiming;
    var summary=byId[entry.id];
    var name=entryName(entry,identity,summary);
    var ownTasks=tasks.filter(function(task){return ownerMatches(task,entry.id,name)});
    var live=statuses!==undefined&&statuses!==null&&typeof statuses.get==="function"?statuses.get(entry.id):undefined;
    var running=(live!==undefined&&live!==null&&live.running===true)
      ||(summary!==undefined&&summary!==null&&summary.running===true);
    if(!running&&timing!==undefined&&timing!==null&&timing.active!==undefined)running=true;
    var status;
    if(running)status="running";
    else if(timing!==undefined&&timing!==null&&timing.lastTurnCompleted===false)status="failed";
    else if(timing!==undefined&&timing!==null&&timing.lastTurnCompleted===true)status="done";
    else if(asArray(childValues===undefined?undefined:childValues.subagentCatalog).length===0&&ownTasks.length===0)status="done";
    else status="idle";
    var current=ownTasks.filter(function(task){return task.status==="in_progress"})[0];
    if(current===undefined)current=ownTasks.filter(function(task){return task.status==="pending"})[0];
    var live0=activity===undefined?undefined:activity.stateOf(entry.id);
    return {
      id:entry.id,
      parentId:node.parentId,
      depth:node.depth,
      name:name,
      roleLabel:roleLabelOf(entry,identity,name,t),
      status:status,
      statusLabel:t("status."+status),
      activityLine:activityLine(live0,status==="running",t),
      timing:timing,
      external:entry.mode==="external",
      mode:entry.mode,
      currentTaskTitle:current===undefined?undefined:current.subject,
      tasks:ownTasks.map(function(task){return taskView(task,t)})
    };
  });

  // The lead's own strip: its tasks, plus board tasks nobody has claimed yet.
  var rootTasks=tasks.filter(function(task){
    if(ownerMatches(task,rootId,rootName))return true;
    return !isNonEmptyString(task.ownerId)&&!isNonEmptyString(task.ownerName);
  });

  var rootLive=statuses!==undefined&&statuses!==null&&typeof statuses.get==="function"?statuses.get(rootId):undefined;
  var rootRunning=(rootLive!==undefined&&rootLive!==null&&rootLive.running===true)
    ||(rootSummary!==undefined&&rootSummary!==null&&rootSummary.running===true);
  var rootIdentity=rootValues===undefined?null:rootValues.subagent;
  var rootActivity=activity===undefined?undefined:activity.stateOf(rootId);

  // The two readings the coordination view needs. The contract graph needs the
  // raw board tasks, because `taskView` deliberately drops `blockedBy`,
  // `writeScopes` and `description`; and each agent's token figure is its own
  // Session's `tokenUsage` projection, read from the same snapshot the rest of
  // the model comes from.
  var usageById=Object.create(null);
  var usageIds=[rootId];
  for(var usageIndex=0;usageIndex<teams.length;usageIndex++)usageIds.push(teams[usageIndex].id);
  for(var usageCursor=0;usageCursor<usageIds.length;usageCursor++){
    var usage=tokenUsageOf(valuesOf(projections[usageIds[usageCursor]]));
    if(usage!==undefined)usageById[usageIds[usageCursor]]=usage;
  }

  return {
    rootId:rootId,
    rootIsCurrent:rootId===sessionId,
    rootName:rootName,
    rootRoleLabel:rootIdentity!==undefined&&rootIdentity!==null?roleLabelOf({mode:rootIdentity.mode},rootIdentity,rootName,t):t("role.master"),
    rootActivity:rootActivity,
    rootStatus:rootRunning?"running":"idle",
    rootStatusLabel:t(rootRunning?"status.running":"status.idle"),
    rootTiming:rootValues===undefined?undefined:rootValues.subagentTiming,
    rootTasks:rootTasks.map(function(task){return taskView(task,t)}),
    teams:teams,
    teamsActive:teams.filter(function(team){return team.status==="running"}).length,
    tasksTotal:tasks.length,
    tasksDone:tasks.filter(function(task){return task.status==="completed"}).length,
    boardTasks:tasks,
    usageById:usageById,
    enabled:enabled,
    hasBoard:board!==undefined&&board!==null,
    failure:failure,
    empty:teams.length===0&&tasks.length===0
  };
}

/**
 * One subscription source per Session: the three snapshots the panel reads,
 * folded into one memoized model so `useSyncExternalStore` never loops.
 */
function createSource(ctx,sessionId,t,activity){
  var cachedList;
  var cachedStatus;
  var cachedRevision=-1;
  var cachedActivity=-1;
  var cached;
  var getSnapshot=function(){
    var list=ctx.sessions.list.getSnapshot();
    var status=ctx.uiSession.sessionStatus.getSnapshot();
    var revision=ctx.locale.getSnapshot().revision;
    var activityRevision=activity===undefined?-1:activity.revision();
    if(cached!==undefined&&cachedList===list&&cachedStatus===status&&cachedRevision===revision&&cachedActivity===activityRevision)return cached;
    cachedList=list;
    cachedStatus=status;
    cachedRevision=revision;
    cachedActivity=activityRevision;
    cached=buildModel(list,status,sessionId,t,activity);
    return cached;
  };
  var subscribe=function(listener){
    var offs=[
      ctx.sessions.list.subscribe(listener),
      ctx.uiSession.sessionStatus.subscribe(listener),
      ctx.locale.subscribe(listener),
      activity===undefined?function(){}:activity.subscribe(listener)
    ];
    return function(){for(var index=0;index<offs.length;index++)offs[index]()};
  };
  return {getSnapshot:getSnapshot,subscribe:subscribe};
}

/* ------------------------------------------------------------------ *
 * Layout: the tree, read two ways
 *
 * Pure functions over the model. Nothing here reads or writes Session state,
 * and nothing here polls: the only loop is a single requestAnimationFrame
 * chain per measurement, cancelled as soon as it has run or the view unmounts.
 * ------------------------------------------------------------------ */

/** The visual weight a node gets, from its depth: master, lead, or member. */
function rankOf(depth){return depth===0?"root":depth===1?"lead":"member"}

/** The deepest level any node reaches; 0 when the session has no subagents. */
function deepestLevel(teams){
  var deepest=0;
  for(var index=0;index<teams.length;index++){
    if(teams[index].depth>deepest)deepest=teams[index].depth;
  }
  return deepest;
}

/**
 * The tree as both views need it: every row in pre-order with its depth, rank,
 * sibling position and whether it closes its parent's rail, plus the edge list
 * and the deepest level reached. The model itself is never modified.
 * @param model - One model cut from `buildModel`.
 * @returns `{rows, edges, deepest}`.
 */
function layoutOf(model){
  var teams=model.teams;
  var lastFlags=[];
  var seen=Object.create(null);
  // Pre-order means the last row carrying a parent id is that parent's last child.
  for(var back=teams.length-1;back>=0;back--){
    var parentId=teams[back].parentId;
    lastFlags[back]=seen[parentId]!==true;
    seen[parentId]=true;
  }
  var counts=Object.create(null);
  var rows=[{id:model.rootId,parentId:undefined,depth:0,rank:"root",last:true,sibling:0,team:undefined}];
  for(var index=0;index<teams.length;index++){
    var team=teams[index];
    var sibling=counts[team.parentId]===undefined?0:counts[team.parentId];
    counts[team.parentId]=sibling+1;
    rows.push({id:team.id,parentId:team.parentId,depth:team.depth,rank:rankOf(team.depth),last:lastFlags[index],sibling:sibling,team:team});
  }
  var statusById=Object.create(null);
  statusById[model.rootId]=model.rootStatus;
  for(var statusIndex=0;statusIndex<teams.length;statusIndex++)statusById[teams[statusIndex].id]=teams[statusIndex].status;
  var edges=[];
  for(var rowIndex=1;rowIndex<rows.length;rowIndex++){
    var row=rows[rowIndex];
    edges.push({key:row.parentId+"->"+row.id,from:row.parentId,to:row.id,state:statusById[row.id],depth:row.depth});
  }
  return {rows:rows,edges:edges,deepest:deepestLevel(teams)};
}

/** The one card's data, so both views show exactly the same facts. */
function nodeDataOf(row,model,t){
  if(row.team===undefined){
    return {
      id:model.rootId,
      parentId:undefined,
      mode:"continuable",
      external:false,
      name:model.rootName,
      roleLabel:model.rootRoleLabel,
      status:model.rootStatus,
      statusLabel:model.rootStatusLabel,
      timing:model.rootTiming,
      activity:activityLine(model.rootActivity,model.rootStatus==="running",t),
      currentTaskTitle:undefined,
      tasks:model.rootTasks
    };
  }
  var team=row.team;
  return {
    id:team.id,
    parentId:team.parentId,
    mode:team.mode,
    external:team.external,
    name:team.name,
    roleLabel:team.roleLabel,
    status:team.status,
    statusLabel:team.statusLabel,
    timing:team.timing,
    activity:team.activityLine,
    currentTaskTitle:team.currentTaskTitle,
    tasks:team.tasks
  };
}

/**
 * One orthogonal connector: down out of the parent, across, then down into the
 * child. A child directly under its parent needs no horizontal leg at all.
 * @param parentX - Parent's bottom-centre x, in diagram pixels.
 * @param parentY - Parent's bottom y.
 * @param childX - Child's top-centre x.
 * @param childY - Child's top y.
 * @returns An SVG path string.
 */
function elbowPath(parentX,parentY,childX,childY){
  if(Math.abs(childX-parentX)<1)return "M"+parentX+" "+parentY+"V"+childY;
  var bend=parentY+Math.round((childY-parentY)/2);
  if(childY-parentY<2)bend=parentY+1;
  return "M"+parentX+" "+parentY+"V"+bend+"H"+childX+"V"+childY;
}

/**
 * Every edge, measured against the nodes actually rendered. Returns null while
 * the diagram has no box, so a hidden panel never records a zero-length path.
 * @param container - The flow diagram element.
 * @param edges - The edge list from `layoutOf`.
 * @returns The measured paths, or null.
 */
function measureEdges(container,edges){
  var box=container.getBoundingClientRect();
  if(box.width===0&&box.height===0)return null;
  var elements=container.querySelectorAll("[data-node-id]");
  var boxes=Object.create(null);
  for(var index=0;index<elements.length;index++){
    var element=elements[index];
    var rect=element.getBoundingClientRect();
    boxes[element.getAttribute("data-node-id")]={left:rect.left-box.left,top:rect.top-box.top,width:rect.width,height:rect.height};
  }
  var paths=[];
  for(var edgeIndex=0;edgeIndex<edges.length;edgeIndex++){
    var edge=edges[edgeIndex];
    var from=boxes[edge.from];
    var to=boxes[edge.to];
    if(from===undefined||to===undefined)continue;
    var parentX=Math.round(from.left+from.width/2);
    var parentY=Math.round(from.top+from.height);
    var childX=Math.round(to.left+to.width/2);
    var childY=Math.round(to.top);
    paths.push({key:edge.key,state:edge.state,depth:edge.depth,d:elbowPath(parentX,parentY,childX,childY)});
  }
  return paths;
}

/** Whether two measured edge lists paint the same diagram. */
function sameEdges(before,after){
  if(before===after)return true;
  if(before.length!==after.length)return false;
  for(var index=0;index<before.length;index++){
    if(before[index].key!==after[index].key||before[index].d!==after[index].d||before[index].state!==after[index].state)return false;
  }
  return true;
}

/* ------------------------------------------------------------------ *
 * Roster: the shipped catalog, read as a reference surface
 *
 * The roster is embedded data rather than Session state, so nothing here can
 * drift with a snapshot. The only live thing a roster card shows is resolved
 * by id against the model `buildModel` already produced, which keeps the
 * tree, the flow and the roster on a single source of truth.
 * ------------------------------------------------------------------ */

/**
 * One `#rrggbb` colour as an `rgba()` string, so a tint needs no `color-mix()`.
 * @param hex - A colour from the roster palette.
 * @param alpha - Opacity for the result, 0 to 1.
 * @returns The `rgba()` string, or undefined when the colour is unparseable.
 */
function hexToRgba(hex,alpha){
  if(typeof hex!=="string")return undefined;
  var value=hex.trim();
  if(value.charAt(0)==="#")value=value.slice(1);
  if(value.length===3)value=value.charAt(0)+value.charAt(0)+value.charAt(1)+value.charAt(1)+value.charAt(2)+value.charAt(2);
  if(!/^[0-9a-fA-F]{6}$/.test(value))return undefined;
  var number=parseInt(value,16);
  return "rgba("+((number>>16)&255)+","+((number>>8)&255)+","+(number&255)+","+alpha+")";
}

/**
 * The roster split the way the view groups it: one master, then one group per
 * team lead with that lead's members. Order comes straight from the embedded
 * array, so the view never re-sorts what the data says.
 * @returns `{master, teams, members, total}`.
 */
function rosterGroups(sourceAgents){
  var agents=asArray(sourceAgents===undefined?ROSTER.agents:sourceAgents);
  var master;
  var leads=[];
  var members=0;
  for(var index=0;index<agents.length;index++){
    var agent=agents[index];
    if(agent===undefined||agent===null)continue;
    if(agent.kind==="master"){if(master===undefined)master=agent}
    else if(agent.kind==="lead")leads.push(agent);
    else if(agent.kind==="member")members++;
  }
  var teams=leads.map(function(lead){
    return {
      lead:lead,
      members:agents.filter(function(agent){
        return agent!==undefined&&agent!==null&&agent.kind==="member"&&agent.team===lead.team;
      })
    };
  });
  return {master:master,teams:teams,members:members,total:agents.length};
}

function decodeRosterMetadataPayload(payload){
  if(typeof payload!=="string"||payload==="")return undefined;
  try{
    var binary=atob(payload);
    var bytes=new Uint8Array(binary.length);
    for(var i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    var value=JSON.parse(new TextDecoder("utf-8").decode(bytes));
    return value!==null&&typeof value==="object"&&!Array.isArray(value)?value:undefined;
  }catch(error){return undefined}
}

/** Read the roster metadata embedded in one declarative preset's YAML. */
function rosterMetadataFromYaml(content){
  var lines=String(content||"").split(/\r?\n/);
  for(var i=0;i<lines.length;i++){
    var row=lines[i].match(/^(\s*)-\s+id:\s*agent-teams-roster-meta\s*$/);
    if(!row)continue;
    var rowIndent=row[1].length;
    var nameOK=false;
    var payload;
    for(var j=i+1;j<lines.length;j++){
      var indent=(lines[j].match(/^\s*/)||[""])[0].length;
      if(lines[j].trim()!==""&&indent<=rowIndent&&/^\s*-\s+id:/.test(lines[j]))break;
      if(/name:\s*['"]?@noctyx-devs\/dsh-agent-teams\/roster-meta['"]?\s*$/.test(lines[j].trim()))nameOK=true;
      var match=lines[j].trim().match(/^payload:\s*['"]?([A-Za-z0-9+/]+={0,2})['"]?\s*$/);
      if(match)payload=match[1];
    }
    if(nameOK&&payload)return decodeRosterMetadataPayload(payload);
  }
  return undefined;
}

/** Read allowedAgentPresets from a rendered preset composition, if it delegates. */
function rosterSpawnsFromYaml(content){
  var lines=String(content||"").split(/\r?\n/);
  var rowIndent=-1,allowIndent=-1,inside=false,found=false,spawns=[];
  for(var i=0;i<lines.length;i++){
    var row=lines[i].match(/^(\s*)-\s+id:\s*['"]?([A-Za-z0-9_-]+)['"]?\s*$/);
    if(row){
      var indent=row[1].length;
      if(inside&&indent<=rowIndent)break;
      if(row[2]==="tool-subagent"){inside=true;found=true;rowIndent=indent}
      continue;
    }
    if(!inside)continue;
    var allowed=lines[i].match(/^(\s*)allowedAgentPresets:\s*$/);
    if(allowed){allowIndent=allowed[1].length;continue}
    if(allowIndent<0)continue;
    var item=lines[i].match(/^(\s*)-\s+([A-Za-z0-9_-]+)\s*$/);
    if(item&&item[1].length>allowIndent){spawns.push(item[2]);continue}
    if(lines[i].trim()!==""&&/^[A-Za-z_][A-Za-z0-9_-]*\s*:/.test(lines[i].trim())){
      var keyIndent=(lines[i].match(/^\s*/)||[""])[0].length;
      if(keyIndent<=allowIndent)allowIndent=-1;
    }
  }
  return found?spawns:undefined;
}

/**
 * Merge custom role metadata with the shipped roster and refresh delegation
 * edges from DSH's authoritative preset definitions.
 */
async function loadRegistryRoster(remote){
  if(!remote||!remote.agentPresets||typeof remote.agentPresets.list!=="function")return undefined;
  var listed=await remote.agentPresets.list();
  if(!listed||listed.ok!==true||!listed.value||!Array.isArray(listed.value.presets))return undefined;
  var presets=listed.value.presets;
  var byId=Object.create(null);
  var agents=asArray(ROSTER.agents).map(function(agent){
    var copy=Object.assign({},agent);
    byId[agent.id]=copy;
    return copy;
  });
  var readRows=presets.filter(function(preset){
    if(preset===undefined||preset===null||preset.broken)return false;
    var shipped=byId[preset.id];
    return shipped===undefined||shipped.kind==="master"||shipped.kind==="lead";
  });
  var results=await Promise.all(readRows.map(async function(preset){
    try{
      var doc=await remote.agentPresets.read(preset.id);
      if(!doc||doc.ok!==true||!doc.value||typeof doc.value.content!=="string")return undefined;
      return {preset:preset,content:doc.value.content};
    }catch(error){return undefined}
  }));
  for(var i=0;i<results.length;i++){
    var result=results[i];
    if(!result)continue;
    var id=result.preset.id;
    var spawns=rosterSpawnsFromYaml(result.content);
    if(byId[id]!==undefined){
      if(spawns!==undefined)byId[id].spawns=spawns;
      continue;
    }
    var metadata=rosterMetadataFromYaml(result.content);
    if(!metadata||metadata.id!==id||!metadata.kind||!metadata.team)continue;
    var dynamic=Object.assign({},metadata,{
      name:result.preset.name||metadata.name,
      description:result.preset.description||metadata.description
    });
    if(dynamic.kind==="lead")dynamic.spawns=spawns===undefined?[]:spawns;
    agents.push(dynamic);
    byId[id]=dynamic;
  }
  return agents;
}

/**
 * The live card data for one roster id, or undefined when that agent has no
 * Session in this panel. This is `nodeDataOf` over the same model the diagram
 * reads, so a roster card cannot disagree with the tree about a status.
 *
 * A Session id is an opaque id, while a roster id is the shipped preset id, so
 * the id is tried first and the resolved display name second: an agent started
 * from the `team-research` preset is named `team-research` in the catalog even
 * though its Session id is not.
 * @param model - One model cut from `buildModel`.
 * @param id - A roster entry's id.
 * @param t - Locale binder.
 * @returns The card data the diagram would render, or undefined.
 */
function rosterLiveOf(model,id,t){
  if(model===undefined||model===null||!isNonEmptyString(id))return undefined;
  var teams=asArray(model.teams);
  var index;
  for(index=0;index<teams.length;index++)if(teams[index].id===id)return nodeDataOf({team:teams[index]},model,t);
  if(id===model.rootId)return nodeDataOf({team:undefined},model,t);
  for(index=0;index<teams.length;index++)if(teams[index].name===id)return nodeDataOf({team:teams[index]},model,t);
  if(id===model.rootName)return nodeDataOf({team:undefined},model,t);
  return undefined;
}

/* ------------------------------------------------------------------ *
 * Coordination: who messaged whom, what reached the master, and which
 * tasks are interfaces between workstreams.
 *
 * The first two read the peer-message fold the activity store keeps per
 * Session; the third reads the board projection. Nothing here polls and
 * nothing here writes: all three are pure functions over data the panel
 * already holds.
 * ------------------------------------------------------------------ */

/** A message target as it is compared: trimmed and case-folded. */
function normalizeTarget(value){return String(value===undefined||value===null?"":value).trim().toLowerCase()}

/** A wall-clock time as `hh:mm:ss`, or an empty string when there is none. */
function clockOf(ms){
  if(typeof ms!=="number"||!isFinite(ms)||ms<=0)return "";
  var date=new Date(ms);
  var pad=function(value){return value<10?"0"+value:String(value)};
  return pad(date.getHours())+":"+pad(date.getMinutes())+":"+pad(date.getSeconds());
}

/** The Sessions whose traffic the coordination surfaces read. */
function coordinationSessionsOf(model){
  var sessions=[{id:model.rootId,name:model.rootName}];
  var teams=asArray(model.teams);
  for(var index=0;index<teams.length;index++){
    if(teams[index].external)continue;
    sessions.push({id:teams[index].id,name:teams[index].name});
  }
  return sessions;
}

/**
 * The peer-message flow and the escalation log, in one pass.
 *
 * Counts come from the fold's per-target totals, so they stay exact after the
 * excerpt log has rolled; the excerpts and the times come from the log itself.
 * @param model - One model cut from `buildModel`.
 * @param store - The activity store, or null when the live stream is unavailable.
 * @returns `{flow, escalations, total, masterCount, dominant, allToMaster}`.
 */
function coordinationOf(model,store){
  var master=Object.create(null);
  master[normalizeTarget(MASTER_TARGET)]=true;
  if(isNonEmptyString(model.rootName))master[normalizeTarget(model.rootName)]=true;
  var rows=Object.create(null);
  var escalations=[];
  var total=0;
  var masterCount=0;
  var sessions=coordinationSessionsOf(model);
  for(var index=0;index<sessions.length;index++){
    var session=sessions[index];
    var state=store===undefined||store===null||typeof store.stateOf!=="function"?undefined:store.stateOf(session.id);
    if(state===undefined||state===null)continue;
    var counts=state.messageCounts===undefined||state.messageCounts===null?{}:state.messageCounts;
    var targets=Object.keys(counts);
    for(var targetIndex=0;targetIndex<targets.length;targetIndex++){
      var target=targets[targetIndex];
      var entry=counts[target];
      if(entry===undefined||entry===null||entry.count<=0)continue;
      var key=session.id+"\u0000"+target;
      rows[key]={key:key,fromId:session.id,from:session.name,to:target,count:entry.count,last:entry.last,master:master[normalizeTarget(target)]===true};
      total+=entry.count;
      if(master[normalizeTarget(target)]===true)masterCount+=entry.count;
    }
    var log=asArray(state.messages);
    for(var logIndex=0;logIndex<log.length;logIndex++){
      var message=log[logIndex];
      if(message===undefined||message===null)continue;
      if(master[normalizeTarget(message.to)]!==true)continue;
      escalations.push({key:session.id+"\u0000"+logIndex,fromId:session.id,from:session.name,to:message.to,text:excerptOf(message.text,EXCERPT_CHARS),time:message.time});
    }
  }
  var flow=Object.keys(rows).map(function(key){return rows[key]});
  flow.sort(function(a,b){
    if(b.count!==a.count)return b.count-a.count;
    if(a.from!==b.from)return a.from<b.from?-1:1;
    return a.to<b.to?-1:a.to>b.to?1:0;
  });
  escalations.sort(function(a,b){return b.time-a.time});
  var share=total===0?0:masterCount/total;
  return {
    flow:flow,
    escalations:escalations,
    total:total,
    masterCount:masterCount,
    dominant:total>0&&share>=DOMINANT_SHARE,
    allToMaster:total>0&&masterCount===total
  };
}

/** Reconstruct the audit timeline from DSH's persisted Session events. */
function auditOf(model,store){
  var rows=[];
  var sessions=coordinationSessionsOf(model);
  for(var i=0;i<sessions.length;i++){
    var session=sessions[i];
    var state=store===undefined||store===null||typeof store.stateOf!=="function"?undefined:store.stateOf(session.id);
    var events=state===undefined||state===null?[]:asArray(state.audit);
    for(var j=0;j<events.length;j++){
      var event=events[j];
      if(event!==undefined&&event!==null)rows.push(Object.assign({actor:session.name},event));
    }
  }
  rows.sort(function(a,b){return b.time-a.time});
  return rows.slice(0,MAX_AUDIT);
}
/** The words that make a task's own text read as an interface. */
var CONTRACT_WORDS=/\b(interface|contract|api|schema|protocol|hand-?off|handoff|boundary|between|expose|exposes|exposed|wire)\b/i;

/**
 * Whether a task is a contract: an interface between two workstreams.
 *
 * A task that other tasks are `blockedBy` is one by construction, because it is
 * the hand-off point. Otherwise the task's own subject and description have to
 * name an interface.
 * @param task - One raw board task.
 * @param dependents - How many other tasks wait on it.
 * @returns Whether the node gets the interface border.
 */
function isContractTask(task,dependents){
  if(dependents>0)return true;
  var text=(isNonEmptyString(task.subject)?task.subject:"")+" "+(isNonEmptyString(task.description)?task.description:"");
  return CONTRACT_WORDS.test(text);
}

/**
 * The contract graph: tasks as nodes, `blockedBy` as edges.
 *
 * Depth is the longest chain of blockers above a task, so one row per level is
 * a topological order and every edge points down. A cycle is broken at the
 * repeat rather than rejected, because a board that briefly disagrees with
 * itself should still draw.
 * @param tasks - The raw `agentTeam` board tasks.
 * @returns `{nodes, edges, hidden, total}`.
 */
function contractGraphOf(tasks){
  var live=[];
  var list=asArray(tasks);
  for(var index=0;index<list.length;index++){
    var task=list[index];
    if(task===undefined||task===null||!isNonEmptyString(task.id))continue;
    if(task.status==="deleted")continue;
    live.push(task);
  }
  var byId=Object.create(null);
  for(var byIndex=0;byIndex<live.length;byIndex++)byId[live[byIndex].id]=live[byIndex];
  var dependents=Object.create(null);
  for(var taskIndex=0;taskIndex<live.length;taskIndex++){
    var blockers=asArray(live[taskIndex].blockedBy);
    for(var blockerIndex=0;blockerIndex<blockers.length;blockerIndex++){
      if(byId[blockers[blockerIndex]]===undefined)continue;
      dependents[blockers[blockerIndex]]=(dependents[blockers[blockerIndex]]===undefined?0:dependents[blockers[blockerIndex]])+1;
    }
  }
  var depthOf=Object.create(null);
  var onStack=Object.create(null);
  var depth=function(id){
    if(depthOf[id]!==undefined)return depthOf[id];
    if(onStack[id]===true)return 0;
    onStack[id]=true;
    var best=0;
    var own=asArray(byId[id].blockedBy);
    for(var ownIndex=0;ownIndex<own.length;ownIndex++){
      if(byId[own[ownIndex]]===undefined)continue;
      var candidate=depth(own[ownIndex])+1;
      if(candidate>best)best=candidate;
    }
    onStack[id]=false;
    depthOf[id]=best;
    return best;
  };
  var nodes=live.map(function(task,order){
    return {id:task.id,task:task,depth:depth(task.id),order:order,dependents:dependents[task.id]===undefined?0:dependents[task.id]};
  });
  nodes.sort(function(a,b){return a.depth-b.depth||a.order-b.order});
  var shown=nodes.slice(0,MAX_GRAPH_TASKS);
  var shownIds=Object.create(null);
  for(var shownIndex=0;shownIndex<shown.length;shownIndex++)shownIds[shown[shownIndex].id]=true;
  var edges=[];
  for(var edgeIndex=0;edgeIndex<shown.length;edgeIndex++){
    var node=shown[edgeIndex];
    var waits=asArray(node.task.blockedBy);
    for(var waitIndex=0;waitIndex<waits.length;waitIndex++){
      if(shownIds[waits[waitIndex]]!==true)continue;
      edges.push({key:waits[waitIndex]+"->"+node.id,from:waits[waitIndex],to:node.id,state:taskDisplayStatus(node.task),depth:node.depth});
    }
  }
  return {nodes:shown,edges:edges,hidden:nodes.length-shown.length,total:nodes.length};
}

/* ------------------------------------------------------------------ *
 * Motion helpers
 *
 * Presentation only. Nothing here reads or writes Session state, and none of
 * it polls: the only loop is a single requestAnimationFrame chain per changing
 * number, cancelled as soon as the value settles or the panel unmounts.
 * ------------------------------------------------------------------ */

/** Whether the OS asks for reduced motion right now. */
function prefersReducedMotion(){
  try{
    if(typeof window==="undefined"||typeof window.matchMedia!=="function")return false;
    var query=window.matchMedia("(prefers-reduced-motion: reduce)");
    return query!==undefined&&query!==null&&query.matches===true;
  }catch(error){return false}
}

/** A decelerating ease: fast start, gentle landing, for a half-second count. */
function easeOutCubic(progress){return 1-Math.pow(1-progress,3)}

/**
 * A number that follows `value` instead of jumping to it.
 *
 * The animation is purely presentational: callers render the true value
 * separately for assistive technology. The first render shows the value as it
 * is, and so does every render under reduced motion.
 * @param value - The true value from the model.
 * @returns The value to paint, which is exactly `value` once it settles.
 */
function useAnimatedNumber(value){
  var target=typeof value==="number"&&isFinite(value)?value:0;
  var reduce=prefersReducedMotion();
  var state=useState(target);
  var shown=state[0];
  var setShown=state[1];
  var painted=useRef(target);
  var frame=useRef(0);
  useEffect(function(){
    var from=painted.current;
    if(reduce||from===target){
      painted.current=target;
      setShown(target);
      return undefined;
    }
    var started=-1;
    var tick=function(now){
      if(started<0)started=now;
      var progress=Math.min(1,(now-started)/COUNT_UP_MS);
      var next=progress>=1?target:Math.round(from+(target-from)*easeOutCubic(progress));
      painted.current=next;
      setShown(next);
      if(progress<1)frame.current=requestAnimationFrame(tick);
    };
    frame.current=requestAnimationFrame(tick);
    return function(){
      if(frame.current!==0)cancelAnimationFrame(frame.current);
      frame.current=0;
    };
  },[target,reduce]);
  return shown;
}

/* ------------------------------------------------------------------ *
 * Components
 * ------------------------------------------------------------------ */

function StatusDot(props){
  return jsx("span",{className:"dsh-tf-dot","data-status":props.status,"aria-hidden":true});
}

function TaskStrip(props){
  var tasks=props.tasks;
  var t=props.t;
  var shown=tasks.slice(0,MAX_TASKS);
  var rest=tasks.length-shown.length;
  var rows=shown.map(function(task){
    return jsxs("li",{className:"dsh-tf-task","data-status":task.display,children:[
      jsx("span",{className:"dsh-tf-taskdot","data-status":task.display,"aria-hidden":true},"dot"),
      jsx("span",{className:"dsh-tf-tasksubject",title:task.subject,children:task.subject},"subject"),
      jsx("span",{className:"dsh-tf-taskstatus",children:task.statusLabel},"status")
    ]},task.id);
  });
  if(rest>0)rows.push(jsx("li",{className:"dsh-tf-more",children:t("tasks.more",{count:rest})},"more"));
  return jsxs("div",{className:"dsh-tf-tasks",children:[
    jsx("div",{className:"dsh-tf-taskshead",children:t("tasks.title")},"head"),
    jsx("ul",{className:"dsh-tf-tasklist",children:rows},"list")
  ]});
}

/**
 * One agent, as a card. Both views render this same component, so the tree and
 * the flowchart can never drift apart in what they show.
 */
function AgentNode(props){
  var data=props.data;
  var t=props.t;
  var depth=props.depth;
  var duration=activityDuration(data.timing,data.status,props.now);
  var live=data.status==="running";
  var label=depth===0?t("open.aria",{name:data.name}):t("open.ariaLevel",{name:data.name,level:depth});
  var body=jsxs("span",{className:"dsh-tf-cardbody",children:[
    jsxs("span",{className:"dsh-tf-nameline",children:[
      jsx("span",{className:"dsh-tf-level","aria-hidden":true,children:t("level.badge",{level:depth})},"level"),
      jsx("span",{className:"dsh-tf-name",title:data.name,children:data.name},"name"),
      jsx("span",{className:"dsh-tf-role",children:data.roleLabel},"role")
    ]},"nameline"),
    jsxs("span",{className:"dsh-tf-metaline",children:[
      jsx("span",{className:"dsh-tf-status","data-status":data.status,children:data.statusLabel},"status"),
      duration===undefined?null:jsx("span",{className:"dsh-tf-duration",children:formatDuration(duration,t)},"duration")
    ]},"metaline"),
    data.activity===undefined?null:jsx("span",{className:"dsh-tf-activity","data-live":live?"true":"false",title:data.activity,children:data.activity},"activity"),
    data.currentTaskTitle===undefined?null:jsx("span",{className:"dsh-tf-current",title:data.currentTaskTitle,children:data.currentTaskTitle},"current")
  ]},"body");
  var dot=jsx(StatusDot,{status:data.status},"dot");
  // An external agent has no local Session, so it is a dashed leaf, not a button.
  if(data.external){
    return jsxs("div",{className:"dsh-tf-card","data-static":"true","data-external":"true","data-node-id":data.id,children:[dot,body]},"card");
  }
  return jsxs("button",{type:"button",className:"dsh-tf-card","data-node-id":data.id,"aria-label":label,onClick:function(){props.onOpen(data)},children:[dot,body]},"card");
}

/** One node and its task strip, in either view. */
function NodeBody(props){
  var data=props.data;
  return jsxs("div",{className:"dsh-tf-nodecol",children:[
    jsx(AgentNode,{data:data,t:props.t,now:props.now,depth:props.depth,onOpen:props.onOpen},"card"),
    data.tasks.length===0?null:jsx(TaskStrip,{tasks:data.tasks,t:props.t},"strip")
  ]},"col");
}

/** The entrance delay: deeper nodes and later siblings arrive later, capped. */
function staggerOf(row){return Math.min((row.depth*4+row.sibling)*STAGGER_MS,MAX_STAGGER_MS)}

/**
 * Tree view: the hierarchy itself. Every row is indented by its depth and
 * carries one rail per ancestor level, so a third-level agent is visibly a
 * child of its second-level parent.
 */
function TreeView(props){
  var layout=props.layout;
  var model=props.model;
  var t=props.t;
  var now=props.now;
  var rows=layout.rows.map(function(row){
    var data=nodeDataOf(row,model,t);
    var rails=[];
    for(var level=0;level<row.depth;level++){
      var join=level===row.depth-1;
      var railProps={className:"dsh-tf-rail","data-join":join?"true":"false"};
      if(join&&row.last)railProps["data-last"]="true";
      rails.push(jsx("span",railProps,"rail:"+level));
    }
    return jsxs("div",{className:"dsh-tf-node dsh-tf-treenode","data-rank":row.rank,"data-depth":row.depth,style:{animationDelay:staggerOf(row)+"ms"},children:[
      rails.length===0?null:jsx("span",{className:"dsh-tf-rails","aria-hidden":true,children:rails},"rails"),
      jsx(NodeBody,{data:data,t:t,now:now,depth:row.depth,onOpen:props.onOpen},"body")
    ]},"row:"+row.id);
  });
  return jsx("div",{className:"dsh-tf-tree",children:rows},"tree");
}

/**
 * Flow view: the same tree as a node-and-edge diagram. The master sits at the
 * top, one lane per team lead runs beneath it, and each lead's members run
 * beneath their lead. Every edge is measured from the rendered nodes.
 */
function FlowView(props){
  var layout=props.layout;
  var model=props.model;
  var t=props.t;
  var now=props.now;
  var edges=layout.edges;
  var containerRef=useRef(null);
  var state=useState([]);
  var paths=state[0];
  var setPaths=state[1];

  // Measure after commit, again whenever the diagram's box changes, and once
  // more on a window resize. A single rAF coalesces the bursts.
  useEffect(function(){
    var container=containerRef.current;
    if(container===undefined||container===null)return undefined;
    var frame=0;
    var run=function(){
      frame=0;
      var next=measureEdges(container,edges);
      if(next===null)return;
      setPaths(function(before){return sameEdges(before,next)?before:next});
    };
    var schedule=function(){if(frame===0)frame=requestAnimationFrame(run)};
    schedule();
    var observer;
    if(typeof ResizeObserver==="function"){
      observer=new ResizeObserver(schedule);
      observer.observe(container);
    }
    window.addEventListener("resize",schedule);
    return function(){
      if(frame!==0)cancelAnimationFrame(frame);
      frame=0;
      if(observer!==undefined)observer.disconnect();
      window.removeEventListener("resize",schedule);
    };
  },[edges]);

  // Pre-order rows: a depth-1 row opens a lane, and every row after it belongs
  // to that lane until the next depth-1 row.
  var lanes=[];
  var lane;
  for(var index=0;index<layout.rows.length;index++){
    var row=layout.rows[index];
    if(row.parentId===model.rootId){
      lane={lead:row,members:[]};
      lanes.push(lane);
      continue;
    }
    if(lane!==undefined)lane.members.push(row);
  }

  var rootData=nodeDataOf(layout.rows[0],model,t);
  var rootNode=jsxs("div",{className:"dsh-tf-node dsh-tf-flownode","data-rank":"root","data-depth":0,style:{animationDelay:"0ms"},children:[
    jsx(AgentNode,{data:rootData,t:t,now:now,depth:0,onOpen:props.onOpen},"card"),
    rootData.tasks.length===0?null:jsx(TaskStrip,{tasks:rootData.tasks,t:t},"strip")
  ]},"rootnode");

  var laneNodes=lanes.map(function(group){
    var leadData=nodeDataOf(group.lead,model,t);
    var leadNode=jsxs("div",{className:"dsh-tf-node dsh-tf-flownode","data-rank":group.lead.rank,"data-depth":group.lead.depth,style:{animationDelay:staggerOf(group.lead)+"ms"},children:[
      jsx(AgentNode,{data:leadData,t:t,now:now,depth:group.lead.depth,onOpen:props.onOpen},"card"),
      leadData.tasks.length===0?null:jsx(TaskStrip,{tasks:leadData.tasks,t:t},"strip")
    ]},"lead:"+group.lead.id);
    var members=group.members.map(function(member){
      var data=nodeDataOf(member,model,t);
      return jsxs("div",{className:"dsh-tf-node dsh-tf-flownode","data-rank":member.rank,"data-depth":member.depth,style:{animationDelay:staggerOf(member)+"ms",marginLeft:((member.depth-1)*10)+"px"},children:[
        jsx(AgentNode,{data:data,t:t,now:now,depth:member.depth,onOpen:props.onOpen},"card"),
        data.tasks.length===0?null:jsx(TaskStrip,{tasks:data.tasks,t:t},"strip")
      ]},"member:"+member.id);
    });
    return jsxs("div",{className:"dsh-tf-lane",children:[leadNode,members]},"lane:"+group.lead.id);
  });

  var edgeNodes=paths.map(function(path){
    var delay=Math.min(path.depth*STAGGER_MS,MAX_STAGGER_MS);
    return jsxs("g",{children:[
      jsx("path",{className:"dsh-tf-edge","data-state":path.state,d:path.d,pathLength:"1",style:{animationDelay:delay+"ms"}},"line"),
      path.state==="running"?jsx("path",{className:"dsh-tf-edgeflow",d:path.d,pathLength:"1",style:{animationDelay:(delay+420)+"ms"}},"flow"):null
    ]},path.key);
  });

  return jsxs("div",{className:"dsh-tf-flow",ref:containerRef,children:[
    jsx("svg",{className:"dsh-tf-edges","aria-hidden":true,focusable:"false",width:"100%",height:"100%",children:edgeNodes},"edges"),
    jsx("div",{className:"dsh-tf-flowroot",children:rootNode},"root"),
    lanes.length===0?null:jsx("div",{className:"dsh-tf-lanes",children:laneNodes},"lanes")
  ]},"flow");
}

/**
 * One agent's avatar: a compact monogram on a neutral tile.
 *
 * The panel uses a neutral monogram tile and a single shared accent.
 * The hex never reaches CSS: `hexToRgba` resolves it to `rgba()` here, because
 * `color-mix()` is not guaranteed. The glyph is hidden from assistive
 * technology, since the card's own text already names the agent.
 */
function rosterMonogram(value){
  var words=String(value===undefined||value===null?"":value).trim().split(/[\s-]+/).filter(Boolean);
  if(words.length===0)return "AT";
  return words.slice(0,2).map(function(word){return word.charAt(0)}).join("").toUpperCase();
}

function RosterAvatar(props){
  return jsx("span",{className:"dsh-tf-avatar",children:
    jsx("span",{className:"dsh-tf-avatarglyph","aria-hidden":true,children:rosterMonogram(props.name||props.id)},"glyph")
  },"avatar");
}
/**
 * The cost and duration readout: what one agent cost in wall-clock and tokens.
 *
 * Duration is the child's own `subagentTiming`, formatted by the same helper the
 * diagram uses. The token figure is the agent's own Session `tokenUsage`
 * projection — its own ledger, not its parent's, which records subagent spend as
 * zero. When a projection carries no value the area says so rather than
 * inventing a number.
 */
function RosterDetail(props){
  var t=props.t;
  var live=props.live;
  var usage=props.usage;
  var duration=live===undefined?undefined:activityDuration(live.timing,props.status,props.now);
  var tokenTitle=usage===undefined?undefined:t("roster.tokens.detail",{
    input:formatTokenCount(usage.input),
    output:formatTokenCount(usage.output),
    read:formatTokenCount(usage.cacheRead),
    write:formatTokenCount(usage.cacheWrite)
  });
  return jsxs("div",{className:"dsh-tf-rdetail",children:[
    jsxs("span",{className:"dsh-tf-rmetaitem",children:[
      jsx("span",{className:"dsh-tf-rkey",children:t("roster.duration")},"key"),
      jsx("span",{className:"dsh-tf-rdur",children:duration===undefined?t("roster.duration.none"):formatDuration(duration,t)},"value")
    ]},"duration"),
    jsxs("span",{className:"dsh-tf-rmetaitem",title:tokenTitle,children:[
      jsx("span",{className:usage===undefined?"dsh-tf-rnote":"dsh-tf-rtok",children:usage===undefined?t("roster.tokens.none"):t("roster.tokens.value",{count:formatTokenCount(usage.total)})},"value")
    ]},"tokens")
  ]},"detail");
}

/** What one roster entry says about itself: its purpose, its tools, its cost. */
function RosterFacts(props){
  var entry=props.entry;
  var t=props.t;
  var live=props.live;
  var status=props.status;
  var spawns=asArray(entry.spawns);
  return jsxs("div",{className:"dsh-tf-rfacts",children:[
    jsx("p",{className:"dsh-tf-rvibe",children:entry.vibe},"vibe"),
    live===undefined||live.activity===undefined?null:jsx("span",{className:"dsh-tf-activity","data-live":status==="running"?"true":"false",title:live.activity,children:live.activity},"activity"),
    jsxs("div",{className:"dsh-tf-rmeta",children:[
      jsxs("span",{className:"dsh-tf-rmetaitem",children:[
        jsx("span",{className:"dsh-tf-rkey",children:t("roster.tools")},"key"),
        jsx("span",{className:"dsh-tf-rtools",children:entry.tools},"value")
      ]},"tools"),
      spawns.length===0?null:jsxs("span",{className:"dsh-tf-rmetaitem",children:[
        jsx("span",{className:"dsh-tf-rkey",children:t("roster.spawns")},"key"),
        jsx("span",{className:"dsh-tf-rspawns",children:spawns.join(", ")},"value")
      ]},"spawns")
    ]},"meta"),
    jsx(RosterDetail,{live:live,status:status,usage:props.usage,now:props.now,t:t},"detail")
  ]},"facts");
}

/**
 * One roster entry as a quiet card: avatar, name, what the agent is for, and
 * the tools it may use. A lead also names what it may spawn, and an agent with
 * a Session in this panel carries the diagram's own status treatment, resolved
 * by id from the model rather than from a second source.
 *
 * The cost and duration area is hidden until the card is hovered or its own
 * Details button is pressed, so the roster stays quiet and the readout is still
 * reachable from the keyboard.
 */
function RosterCard(props){
  var entry=props.entry;
  var t=props.t;
  var live=props.live;
  var kind=entry.kind;
  var style={animationDelay:(props.delay===undefined?0:props.delay)+"ms"};
  var status=live===undefined?undefined:live.status;
  var duration=live===undefined?undefined:activityDuration(live.timing,status,props.now);
  var openState=useState(false);
  var open=openState[0];
  var setOpen=openState[1];
  var liveBadge=live===undefined?null:jsxs("span",{className:"dsh-tf-rlive",children:[
    jsx(StatusDot,{status:status},"dot"),
    jsx("span",{className:"dsh-tf-status","data-status":status,children:live.statusLabel},"label"),
    duration===undefined?null:jsx("span",{className:"dsh-tf-rdur",children:formatDuration(duration,t)},"duration")
  ]},"live");
  var details=live===undefined?null:jsx("button",{
    type:"button",
    className:"dsh-tf-rdet",
    "aria-expanded":open,
    onClick:function(){setOpen(!open)},
    children:open?t("roster.details.hide"):t("roster.details")
  },"details");
  return jsxs("article",{className:"dsh-tf-rcard","data-kind":kind,"data-open":open?"true":"false",style:style,children:[
    jsx(RosterAvatar,{name:entry.name,id:entry.id},"avatar"),
    jsxs("div",{className:"dsh-tf-rbody",children:[
      jsxs("div",{className:"dsh-tf-rnameline",children:[
        jsx("span",{className:"dsh-tf-rname",title:entry.id,children:entry.id},"name"),
        jsx("span",{className:"dsh-tf-rkind",children:t("roster.kind."+kind)},"kind"),
        liveBadge,
        details
      ]},"nameline"),
      jsx(RosterFacts,{entry:entry,live:live,status:status,usage:props.usage,now:props.now,t:t},"facts")
    ]},"body")
  ]},"card:"+entry.id);
}

/**
 * One roster entry, at the density its liveness earns.
 *
 * An agent with a Session in this panel renders the full card, and never
 * collapses. Every other agent renders one compact row — avatar, name, kind and
 * a single line of its vibe — and that row is the button that expands it. The
 * expansion state is this row's own, so opening one agent never moves another.
 */
function RosterEntry(props){
  var entry=props.entry;
  var t=props.t;
  var live=props.live;
  var openState=useState(false);
  var open=openState[0];
  var setOpen=openState[1];
  if(live!==undefined){
    return jsx(RosterCard,{entry:entry,live:live,usage:props.usage,t:t,now:props.now,delay:props.delay},"card");
  }
  var style={animationDelay:(props.delay===undefined?0:props.delay)+"ms"};
  return jsxs("div",{className:"dsh-tf-rentry","data-open":open?"true":"false",style:style,children:[
    jsxs("button",{
      type:"button",
      className:"dsh-tf-rrow",
      "aria-expanded":open,
      title:t(open?"roster.collapse":"roster.expand",{name:entry.id}),
      onClick:function(){setOpen(!open)},
      children:[
        jsx(RosterAvatar,{name:entry.name,id:entry.id},"avatar"),
        jsxs("span",{className:"dsh-tf-rrownames",children:[
          jsx("span",{className:"dsh-tf-rname",title:entry.id,children:entry.id},"name"),
          jsx("span",{className:"dsh-tf-rkind",children:t("roster.kind."+entry.kind)},"kind")
        ]},"names"),
        jsx("span",{className:"dsh-tf-rrowvibe",children:entry.vibe},"vibe"),
        jsx("span",{className:"dsh-tf-rchev","aria-hidden":true,children:open?"▾":"▸"},"chev")
      ]
    },"row"),
    open?jsx(RosterFacts,{entry:entry,live:undefined,status:undefined,usage:props.usage,now:props.now,t:t},"facts"):null
  ]},"entry:"+entry.id);
}

/**
 * Roster view: the shipped catalog, grouped the way the panel reads it.
 *
 * The master is one full-width card, then one group per team: the lead, and
 * its members nested beneath it and indented. The whole catalog is always
 * shown — it is a reference surface, not only a live monitor — but at the
 * density each entry's liveness earns: a live agent keeps its full card, and
 * every other agent collapses to one expandable row.
 */
function RosterView(props){
  var model=props.model;
  var t=props.t;
  var now=props.now;
  var agents=asArray(props.agents===undefined?ROSTER.agents:props.agents);
  var groups=useMemo(function(){return rosterGroups(agents)},[agents]);
  // Live status is looked up by id in the model the diagram reads. A roster
  // entry with no Session in this panel has no card data, and shows no status.
  var liveById=useMemo(function(){
    var map=Object.create(null);
    for(var entryIndex=0;entryIndex<agents.length;entryIndex++){
      var found=rosterLiveOf(model,agents[entryIndex].id,t);
      if(found!==undefined)map[agents[entryIndex].id]=found;
    }
    return map;
  },[model,t,agents.length]);
  // "Live" means the agent has a Session in this panel right now, which is
  // exactly the set of cards that carry a status. Running is the panel's own
  // summary chip, so the roster header does not repeat it.
  var live=0;
  for(var countIndex=0;countIndex<agents.length;countIndex++){
    if(liveById[agents[countIndex].id]!==undefined)live++;
  }
  // One stagger scale for the whole panel: cards arrive in reading order.
  var step=0;
  var delayOf=function(){
    var value=Math.min(step*STAGGER_MS,MAX_STAGGER_MS);
    step+=1;
    return value;
  };

  var head=jsxs("div",{className:"dsh-tf-rosterhead",children:[
    jsx("span",{children:t("roster.summary",{teams:groups.teams.length,members:groups.members})},"summary"),
    jsx("span",{className:"dsh-tf-rsep","aria-hidden":true,children:"·"},"sep"),
    jsx("b",{children:t("roster.live",{live:live})},"live"),
    jsx("button",{type:"button",className:"dsh-tf-rrefresh",onClick:props.onRefresh,children:t("roster.refresh")},"refresh")
  ]},"head");

  var master=groups.master;
  // The token figure is the agent's own Session projection, looked up by the
  // Session id the live card resolved to. A roster entry with no Session has no
  // usage, and its detail area says so.
  var usageFor=function(live){
    if(live===undefined||model.usageById===undefined)return undefined;
    return model.usageById[live.id];
  };
  var masterCard=master===undefined?null:jsx(RosterEntry,{entry:master,live:liveById[master.id],usage:usageFor(liveById[master.id]),t:t,now:now,delay:delayOf()},"master");
  var teamNodes=groups.teams.map(function(group){
    var lead=group.lead;
    var leadCard=jsx(RosterEntry,{entry:lead,live:liveById[lead.id],usage:usageFor(liveById[lead.id]),t:t,now:now,delay:delayOf()},"lead:"+lead.id);
    var memberNodes=group.members.map(function(member){
      return jsx("li",{className:"dsh-tf-rmember",children:
        jsx(RosterEntry,{entry:member,live:liveById[member.id],usage:usageFor(liveById[member.id]),t:t,now:now,delay:delayOf()},"card")
      },"member:"+member.id);
    });
    return jsxs("div",{className:"dsh-tf-rteam",children:[
      leadCard,
      memberNodes.length===0?null:jsx("ul",{className:"dsh-tf-rmembers",children:memberNodes},"members")
    ]},"team:"+lead.id);
  });

  return jsxs("div",{className:"dsh-tf-roster",children:[
    head,
    masterCard===null?null:jsx("div",{className:"dsh-tf-rroot",children:masterCard},"root"),
    teamNodes.length===0?null:jsx("div",{className:"dsh-tf-rteams",children:teamNodes},"teams")
  ]},"roster");
}

/**
 * The contract graph: the board as a node-and-edge diagram, never as a list.
 *
 * Nodes are HTML, so each one can carry a title, a status dot and its owner;
 * edges are measured from the rendered nodes exactly as the flow view measures
 * its tree, and redrawn on a resize or a data change, coalesced into one rAF.
 */
function ContractGraph(props){
  var graph=props.graph;
  var t=props.t;
  var edges=graph.edges;
  var containerRef=useRef(null);
  var state=useState([]);
  var paths=state[0];
  var setPaths=state[1];

  // Measure after commit, again whenever the diagram's box changes, and once
  // more on a window resize. A single rAF coalesces the bursts.
  useEffect(function(){
    var container=containerRef.current;
    if(container===undefined||container===null)return undefined;
    var frame=0;
    var run=function(){
      frame=0;
      var next=measureEdges(container,edges);
      if(next===null)return;
      setPaths(function(before){return sameEdges(before,next)?before:next});
    };
    var schedule=function(){if(frame===0)frame=requestAnimationFrame(run)};
    schedule();
    var observer;
    if(typeof ResizeObserver==="function"){
      observer=new ResizeObserver(schedule);
      observer.observe(container);
    }
    window.addEventListener("resize",schedule);
    return function(){
      if(frame!==0)cancelAnimationFrame(frame);
      frame=0;
      if(observer!==undefined)observer.disconnect();
      window.removeEventListener("resize",schedule);
    };
  },[edges]);

  // One row per level of the dependency graph, which is a topological order, so
  // every edge runs downwards and no elbow has to travel back up the diagram.
  var levels=[];
  for(var index=0;index<graph.nodes.length;index++){
    var node=graph.nodes[index];
    var level=levels[node.depth];
    if(level===undefined){level=[];levels[node.depth]=level}
    level.push(node);
  }
  var rows=levels.map(function(group,levelIndex){
    var nodes=group.map(function(node){
      var task=node.task;
      var contract=isContractTask(task,node.dependents);
      var owner=isNonEmptyString(task.ownerName)?task.ownerName:(isNonEmptyString(task.ownerId)?task.ownerId:undefined);
      var title=isNonEmptyString(task.subject)?task.subject:task.id;
      return jsxs("div",{
        className:"dsh-tf-cnode",
        "data-node-id":node.id,
        "data-contract":contract?"true":"false",
        title:title+(contract?" · "+t("coord.graph.interface"):""),
        children:[
          jsx("span",{className:"dsh-tf-cnode-dot","data-status":taskDisplayStatus(task),"aria-hidden":true},"dot"),
          jsxs("span",{className:"dsh-tf-cnodebody",children:[
            jsx("span",{className:"dsh-tf-cnodetitle",children:title},"title"),
            owner===undefined?null:jsx("span",{className:"dsh-tf-cnodeowner",children:owner},"owner")
          ]},"body")
        ]
      },node.id);
    });
    return jsx("div",{className:"dsh-tf-clevel",children:nodes},"level:"+levelIndex);
  });

  var edgeNodes=paths.map(function(path){
    return jsx("path",{className:"dsh-tf-edge","data-state":path.state,d:path.d,pathLength:"1"},path.key);
  });

  return jsxs("div",{className:"dsh-tf-cgraph",ref:containerRef,children:[
    jsx("svg",{className:"dsh-tf-edges","aria-hidden":true,focusable:"false",width:"100%",height:"100%",children:edgeNodes},"edges"),
    rows
  ]},"graph");
}

/**
 * Coordination view: three stacked readings of how the team works.
 *
 * The first two come from the peer-message fold the activity store keeps per
 * Session, so they show what the team has actually said to itself while this
 * panel has been following it. The third is the board as a diagram.
 */
function CoordinationView(props){
  var model=props.model;
  var t=props.t;
  var store=props.store;
  var coord=useMemo(function(){return coordinationOf(model,store)},[model,store]);
  var graph=useMemo(function(){return contractGraphOf(model.boardTasks)},[model.boardTasks]);
  var audit=useMemo(function(){return auditOf(model,store)},[model,store]);

  var flowRows=coord.flow.map(function(row){
    var dominant=row.master&&coord.dominant;
    return jsxs("li",{className:"dsh-tf-crow","data-dominant":dominant?"true":"false",children:[
      jsxs("span",{className:"dsh-tf-cpath",children:[
        jsx("span",{className:"dsh-tf-cfrom",title:row.from,children:row.from},"from"),
        jsx("span",{className:"dsh-tf-carrow","aria-hidden":true,children:"→"},"arrow"),
        jsx("span",{className:"dsh-tf-cto",title:row.to,children:row.to},"to")
      ]},"path"),
      dominant?jsx("span",{className:"dsh-tf-cflag",children:t("coord.flow.flag")},"flag"):null,
      jsx("span",{className:"dsh-tf-cnum",children:row.count},"count"),
      jsx("span",{className:"dsh-tf-ctime",children:clockOf(row.last)},"time")
    ]},row.key);
  });

  var escalationRows=coord.escalations.slice(0,MAX_ESCALATIONS).map(function(row){
    return jsxs("li",{className:"dsh-tf-cesc",children:[
      jsxs("span",{className:"dsh-tf-cescol",children:[
        jsx("span",{className:"dsh-tf-cescfrom",title:row.from,children:row.from},"from"),
        jsx("span",{className:"dsh-tf-ctime",children:clockOf(row.time)},"time")
      ]},"col"),
      row.text===""?null:jsx("p",{className:"dsh-tf-cesctext",children:row.text},"text")
    ]},row.key);
  });

  var auditRows=audit.map(function(row){
    return jsxs("li",{className:"dsh-tf-auditrow",children:[
      jsxs("div",{className:"dsh-tf-audithead",children:[
        jsx("span",{className:"dsh-tf-auditactor",children:row.actor},"actor"),
        jsx("span",{className:"dsh-tf-auditname",children:row.name},"name"),
        jsx("span",{className:"dsh-tf-auditstate","data-state":row.state,children:t("audit.state."+row.state)},"state")
      ]},"head"),
      row.detail?jsx("p",{className:"dsh-tf-auditdetail",children:row.detail},"detail"):null,
      row.returned?jsx("p",{className:"dsh-tf-auditdetail",children:t("audit.returned")+": "+row.returned},"returned"):null,
      jsx("span",{className:"dsh-tf-ctime",children:clockOf(row.time)},"time")
    ]},row.key);
  });

  var auditSection=jsxs("section",{className:"dsh-tf-csec",children:[
    jsx("h3",{className:"dsh-tf-ctitle",children:t("audit.title")},"title"),
    audit.length===0
      ?jsx("p",{className:"dsh-tf-cnote",children:t("audit.empty")},"empty")
      :jsx("ul",{className:"dsh-tf-auditlist",children:auditRows},"list"),
    jsx("p",{className:"dsh-tf-cnote",children:t("audit.note")},"note")
  ]},"audit");
  var flowSection=jsxs("section",{className:"dsh-tf-csec",children:[
    jsx("h3",{className:"dsh-tf-ctitle",children:t("coord.flow.title")},"title"),
    coord.dominant?jsx("p",{className:"dsh-tf-cnote",children:t(coord.allToMaster?"coord.flow.allMaster":"coord.flow.mostMaster")},"dominance"):null,
    coord.flow.length===0
      ?jsx("p",{className:"dsh-tf-cnote",children:t("coord.flow.empty")},"empty")
      :jsx("ul",{className:"dsh-tf-clist",children:flowRows},"list"),
    coord.total===0?null:jsx("p",{className:"dsh-tf-cnote",children:t("coord.flow.note")},"note")
  ]},"flow");

  var escalationSection=jsxs("section",{className:"dsh-tf-csec",children:[
    jsx("h3",{className:"dsh-tf-ctitle",children:t("coord.esc.title")},"title"),
    coord.escalations.length===0
      ?jsx("p",{className:"dsh-tf-cnote",children:t("coord.esc.empty")},"empty")
      :jsx("ul",{className:"dsh-tf-clist",children:escalationRows},"list"),
    coord.escalations.length>MAX_ESCALATIONS
      ?jsx("p",{className:"dsh-tf-cnote",children:t("coord.esc.more",{count:MAX_ESCALATIONS,total:coord.escalations.length})},"more")
      :null
  ]},"escalations");

  var graphSection=jsxs("section",{className:"dsh-tf-csec",children:[
    jsx("h3",{className:"dsh-tf-ctitle",children:t("coord.graph.title")},"title"),
    graph.total===0
      ?jsx("p",{className:"dsh-tf-cnote",children:t("coord.graph.empty")},"empty")
      :jsx(ContractGraph,{graph:graph,t:t},"graph"),
    graph.hidden>0
      ?jsx("p",{className:"dsh-tf-cnote",children:t("coord.graph.more",{hidden:graph.hidden,shown:graph.nodes.length})},"more")
      :null
  ]},"graphsection");

  return jsxs("div",{className:"dsh-tf-coord",children:[auditSection,flowSection,escalationSection,graphSection]},"coord");
}

/**
 * The view switcher: a segmented control, exposed as a tablist with roving
 * tabindex and the arrow, Home and End keys a tablist is expected to answer.
 */
function ViewSwitcher(props){
  var t=props.t;
  var value=props.value;
  var onChange=props.onChange;
  var tabs=[
    {id:VIEW_TREE,label:t("view.tree")},
    {id:VIEW_FLOW,label:t("view.flow")},
    {id:VIEW_ROSTER,label:t("view.roster")},
    {id:VIEW_COORD,label:t("view.coord")}
  ];
  var onKeyDown=function(event){
    var current=-1;
    for(var index=0;index<tabs.length;index++){if(tabs[index].id===value)current=index}
    var next=-1;
    if(event.key==="ArrowRight"||event.key==="ArrowDown")next=(current+1)%tabs.length;
    else if(event.key==="ArrowLeft"||event.key==="ArrowUp")next=(current+tabs.length-1)%tabs.length;
    else if(event.key==="Home")next=0;
    else if(event.key==="End")next=tabs.length-1;
    if(next<0)return;
    event.preventDefault();
    onChange(tabs[next].id);
    var buttons=event.currentTarget.querySelectorAll('[role="tab"]');
    if(buttons.length>next&&typeof buttons[next].focus==="function")buttons[next].focus();
  };
  var items=tabs.map(function(tab){
    var selected=tab.id===value;
    return jsx("button",{
      type:"button",
      role:"tab",
      id:props.id+"-"+tab.id,
      "aria-selected":selected,
      "aria-controls":props.panelId,
      tabIndex:selected?0:-1,
      className:"dsh-tf-view",
      "data-selected":selected?"true":"false",
      onClick:function(){onChange(tab.id)},
      children:tab.label
    },tab.id);
  });
  return jsx("div",{className:"dsh-tf-views",role:"tablist","aria-label":t("view.aria"),onKeyDown:onKeyDown,children:items},"views");
}

/** One header statistic: the painted count, and the true one for assistive tech. */
function StatChip(props){
  return jsxs("span",{className:"dsh-tf-chip","data-tone":props.tone,children:[
    jsx("span",{"aria-hidden":true,children:props.shown},"shown"),
    jsx("span",{className:"dsh-tf-sr","aria-live":"polite","aria-atomic":"true",children:props.truth},"truth")
  ]},props.name);
}

function TeamsFlowPanel(props){
  var t=props.t;
  var source=props.source;
  var model=useSyncExternalStore(source.subscribe,source.getSnapshot,source.getSnapshot);
  var state=useState(function(){return Date.now()});
  var now=state[0];
  var setNow=state[1];
  var rosterState=useState(ROSTER.agents);
  var rosterAgents=rosterState[0];
  var setRosterAgents=rosterState[1];
  var rosterRefreshState=useState(0);
  var rosterRefresh=rosterRefreshState[0];
  var setRosterRefresh=rosterRefreshState[1];
  var viewState=useState(VIEW_TREE);
  var view=viewState[0];
  var setView=viewState[1];
  useEffect(function(){
    if(view!==VIEW_ROSTER)return undefined;
    var active=true;
    loadRegistryRoster(props.remote).then(function(agents){if(active&&Array.isArray(agents))setRosterAgents(agents)}).catch(function(){});
    return function(){active=false};
  },[view,props.remote,rosterRefresh]);
  // A DOM id per mounted panel: retained panes for other Sessions stay in the
  // document, so a fixed id would be duplicated.
  var idRef=useRef(0);
  if(idRef.current===0){panelSeq+=1;idRef.current=panelSeq}
  var base="dsh-tf-panel-"+idRef.current;
  var anyRunning=model.teams.some(function(team){return team.status==="running"});
  var layout=useMemo(function(){return layoutOf(model)},[model]);
  var runningCount=model.teamsActive+(model.rootStatus==="running"?1:0);
  // Counts that ease between snapshots; the true values are rendered beside
  // them for assistive technology.
  var agents=useAnimatedNumber(layout.rows.length);
  var running=useAnimatedNumber(runningCount);
  var deepest=useAnimatedNumber(layout.deepest);
  useEffect(function(){
    // A display clock only: it advances the "active for" readout while a team
    // runs. It never reads or refetches Session state.
    if(!anyRunning)return undefined;
    var timer=setInterval(function(){setNow(Date.now())},1000);
    return function(){clearInterval(timer)};
  },[anyRunning]);

  // Follow every agent in the tree, including the lead, so each card can show
  // what that agent is doing right now. Idempotent per Session id.
  useEffect(function(){
    var ensure=props.ensureActivity;
    if(typeof ensure!=="function")return undefined;
    ensure(model.rootId);
    model.teams.forEach(function(team){if(!team.external)ensure(team.id)});
    return undefined;
  },[props.ensureActivity,model.rootId,model.teams.length]);

  var handleOpen=function(data){
    if(data.id===model.rootId){props.onOpenRoot(model.rootId);return}
    props.onOpen(data);
  };

  // The switcher is shared by both branches below: the roster is a reference
  // surface, so it stays reachable even in a session with no team yet.
  var switcher=jsx(ViewSwitcher,{t:t,value:view,onChange:setView,id:base+"-view",panelId:base+"-diagram"},"views");
  var head=jsxs("div",{className:"dsh-tf-head",children:[
    jsx("span",{className:"dsh-tf-title",children:t("tab.title")},"title"),
    switcher
  ]},"head");

  if(model.empty){
    var emptyNotice=jsxs("div",{className:"dsh-tf-empty",children:[
        jsx("p",{className:"dsh-tf-emptytitle",children:t("empty.title")},"title"),
        jsx("p",{className:"dsh-tf-emptybody",children:t("empty.body")},"body"),
        jsxs("ul",{className:"dsh-tf-emptylist",children:[
          jsx("li",{children:t("empty.step1")},"step1"),
          jsx("li",{children:t("empty.step2")},"step2")
        ]},"list")
      ]},"empty");
    return jsxs("div",{className:"dsh-tf",children:[
      head,
      jsx("div",{className:"dsh-tf-diagram",id:base+"-diagram",role:"tabpanel","aria-labelledby":base+"-view-"+view,children:
        view===VIEW_ROSTER
          ?jsx(RosterView,{model:model,t:t,now:now,agents:rosterAgents,onRefresh:function(){setRosterRefresh(function(value){return value+1})}},"roster")
          :view===VIEW_COORD
            ?jsx(CoordinationView,{model:model,store:props.activityStore,t:t},"coord")
          :emptyNotice
      },base+"-diagram")
    ]},"panel");
  }

  var notices=[];
  if(model.failure!==undefined){
    notices.push(jsx("div",{className:"dsh-tf-notice","data-tone":"error",children:t("teams.failure",{message:model.failure})},"failure"));
  }else if(!model.enabled){
    notices.push(jsx("div",{className:"dsh-tf-notice","data-tone":"warn",children:t(model.hasBoard?"teams.off":"teams.disabled")},"off"));
  }

  var percent=model.tasksTotal===0?0:Math.round(model.tasksDone*100/model.tasksTotal);
  var progressLabel=t("summary.progress",{done:model.tasksDone,total:model.tasksTotal});
  var progress=model.tasksTotal===0?null:jsxs("div",{className:"dsh-tf-progress",children:[
    jsx("div",{className:"dsh-tf-progressbar",role:"progressbar","aria-valuenow":model.tasksDone,"aria-valuemin":0,"aria-valuemax":model.tasksTotal,"aria-label":progressLabel,children:
      jsx("div",{className:"dsh-tf-progressfill","data-active":model.tasksDone<model.tasksTotal?"true":"false",style:{width:percent+"%"}},"fill")
    },"bar"),
    jsx("div",{className:"dsh-tf-progresslabel","aria-hidden":true,children:progressLabel},"label")
  ]},"progress");

  var stats=jsxs("div",{className:"dsh-tf-summary",children:[
    jsx(StatChip,{name:"agents",shown:t("summary.agents",{count:agents}),truth:t("summary.agents",{count:layout.rows.length})},"agents"),
    jsx(StatChip,{name:"running",shown:t("summary.running",{count:running}),truth:t("summary.running",{count:runningCount}),tone:runningCount>0?"running":undefined},"running"),
    jsx(StatChip,{name:"depth",shown:t("summary.depth",{depth:deepest}),truth:t("summary.depth",{depth:layout.deepest})},"depth")
  ]},"stats");

  var diagram=jsxs("div",{className:"dsh-tf-diagram",id:base+"-diagram",role:"tabpanel","aria-labelledby":base+"-view-"+view,children:[
    view===VIEW_ROSTER
      ?jsx(RosterView,{model:model,t:t,now:now,agents:rosterAgents,onRefresh:function(){setRosterRefresh(function(value){return value+1})}},"roster")
      :view===VIEW_COORD
        ?jsx(CoordinationView,{model:model,store:props.activityStore,t:t},"coord")
        :view===VIEW_FLOW
          ?jsx(FlowView,{layout:layout,model:model,t:t,now:now,onOpen:handleOpen},"flow")
          :jsx(TreeView,{layout:layout,model:model,t:t,now:now,onOpen:handleOpen},"tree")
  ]},base+"-diagram");

  return jsxs("div",{className:"dsh-tf",children:[
    head,
    stats,
    progress,
    notices,
    diagram
  ]},"panel");
}

/** The guide page's glyph for this tab type. */
function TeamsFlowIcon(props){
  var size=props!==undefined&&props!==null&&typeof props.size==="number"?props.size:16;
  return jsx("svg",{width:size,height:size,viewBox:"0 0 36 36","aria-hidden":true,focusable:"false",children:jsxs("g",{fill:"none",stroke:"currentColor","stroke-width":3,"stroke-linecap":"round","stroke-linejoin":"round",children:[
    jsx("path",{d:"M18 12v4"},"stem"),
    jsx("path",{d:"M9 21v-5h18v5"},"branch"),
    jsx("circle",{cx:18,cy:8,r:4,fill:"currentColor",stroke:"none"},"root"),
    jsx("circle",{cx:9,cy:25,r:4,fill:"currentColor",stroke:"none"},"left"),
    jsx("circle",{cx:27,cy:25,r:4,fill:"currentColor",stroke:"none"},"right")
  ]})},"icon");
}

/* ------------------------------------------------------------------ *
 * Plugin
 * ------------------------------------------------------------------ */

return {
  inject:["slots","locale","sidebarRightTabs","sidebarRight","sessions","uiSession","uiSession.sessionStatus","uiWorkspace","remote"],
  apply:function(ctx){
    var t=ctx.locale.bind(NS);
    // A load marker: lets a support session confirm this exact build reached
    // the page. Harmless and overwritten on every load.
    try{document.documentElement.setAttribute("data-dsh-agent-teams-loaded","1")}catch(error){}
    // One live-activity store for every agent this panel renders. It is built
    // lazily, inside the session slot, because `ctx.remote` is not yet
    // guaranteed when the plugin applies. A failure must not take the panel
    // down with it, so the store stays optional.
    var activity;
    var activityFor=function(){
      if(activity!==undefined)return activity;
      try{
        activity=createActivityStore(ctx.remote);
        ctx.effect(function(){return function(){activity.releaseAll()}},"teams-flow: activity streams");
      }catch(error){activity=null}
      return activity;
    };

    ctx.effect(function(){
      var style=document.createElement("style");
      style.setAttribute("data-dsh-teams-flow","");
      style.textContent=CSS;
      document.head.appendChild(style);
      return function(){style.remove()};
    },"teams-flow: styles");

    ctx.effect(function(){return ctx.locale.register(NS,{en:en,zh:zh})},"teams-flow: dictionaries");

    // Stage one: what the tab type is. A page type, so it names no patterns.
    ctx.effect(function(){return ctx.sidebarRightTabs.register({
      id:TAB_ID,
      kind:TAB_KIND,
      keepMounted:true,
      title:function(){return t("tab.title")},
      guide:[{
        id:"teams-flow",
        order:10,
        title:function(){return t("tab.title")},
        description:function(){return t("tab.description")},
        icon:TeamsFlowIcon
      }]
    })},"teams-flow: tab type");

    var sources=new Map();
    var sourceFor=function(sessionId){
      var held=sources.get(sessionId);
      if(held!==undefined)return held;
      var created=createSource(ctx,sessionId,t,activityFor()||undefined);
      sources.set(sessionId,created);
      return created;
    };
    var openTeam=function(team){
      if(team.external)return;
      ctx.uiWorkspace.openSession({
        parentSessionId:team.parentId,
        childSessionId:team.id,
        mode:team.mode
      });
    };
    var openRoot=function(rootId){ctx.uiWorkspace.openSession(rootId)};

    // Stage two: the body, keyed by the definition's own id.
    ctx.effect(function(){return ctx.slots.inject("sidebar.right.pane.tab",function(){
      return ctx.slots.register({
        name:"sidebar.right.pane.tab",
        key:TAB_ID,
        locale:NS,
        inject:function(sessionId){
          var store=activityFor();
          return {
            source:sourceFor(sessionId),
            // The panel must render even when the live stream is unavailable.
            ensureActivity:store===undefined||store===null?function(){}:store.ensure,
            // The coordination view reads the peer-message fold this store keeps
            // per Session. It is the same store the activity lines come from, so
            // no second stream is opened for it.
            activityStore:store===undefined||store===null?null:store,
            remote:ctx.remote,
            onOpen:openTeam,
            onOpenRoot:openRoot
          };
        }
      },TeamsFlowPanel)
    })},"teams-flow: tab body");

    ctx.effect(function(){return function(){sources.clear()}},"teams-flow: source cache");

    // A client-owned `/teamflow` command. Registered behind a nested inject so a
    // profile without the command surface still loads the panel.
    ctx.inject(["commandUi"],function(scope){
      scope.effect(function(){return scope.commandUi.register({
        name:"teamflow",
        label:function(){return t("command.label")},
        description:function(){return t("command.description")},
        available:function(session){return Boolean(session!==undefined&&session!==null&&session.sessionId)},
        ui:{
          kind:"action",
          run:function(){ctx.sidebarRight.openTab(TAB_KIND)}
        }
      })},"teams-flow: /teamflow command");
    });

    // Auto-reveal once per Session: the first time the on-screen Session's tree
    // gains a subagent, open the tab. The per-Session guard means a later close
    // is final. A reveal focuses the pane (`openWithPaneFocus`), so it is
    // deferred while the user is composing text, and only for a bounded number
    // of snapshot changes, so it never lands long after the moment it belonged to.
    var revealed=new Set();
    var deferred=new Map();
    var checkReveal=function(){
      var sessionId=ctx.sidebarRight.mounted.getSnapshot();
      if(sessionId===undefined||revealed.has(sessionId))return;
      var list=ctx.sessions.list.getSnapshot();
      var values=list.projectionsBySession!==undefined?list.projectionsBySession[sessionId]:undefined;
      var catalog=values!==undefined&&values.values!==undefined?values.values.subagentCatalog:undefined;
      if(!Array.isArray(catalog)||catalog.length===0)return;
      if(userIsTyping()){
        var left=deferred.get(sessionId);
        if(left===undefined){deferred.set(sessionId,MAX_DEFER);return}
        if(left>0){deferred.set(sessionId,left-1);return}
      }
      deferred.delete(sessionId);
      try{
        ctx.sidebarRight.openTab(TAB_KIND);
        revealed.add(sessionId);
      }catch(error){
        // No on-screen surface yet; the next snapshot change retries.
      }
    };
    ctx.effect(function(){
      var offs=[ctx.sessions.list.subscribe(checkReveal),ctx.sidebarRight.mounted.subscribe(checkReveal)];
      return function(){for(var index=0;index<offs.length;index++)offs[index]()};
    },"teams-flow: auto-reveal");
  }
};

}});
