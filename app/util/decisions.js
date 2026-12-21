import roman from 'romans';
import { ORGAN_CBD, BODY_COP, BODY_EXCOP, BODY_CP, BODY_NP } from '../data/treaties.js';
import { CHANGE_LOG_FIELDS, TIMELINE_TYPES } from '../data/decisions/change-log.js';

// ('COP', 16, 1) -> "CBD/COP/16/01". Same format as gaia decisions buildCode.
export function buildDecisionCode(body, session, decision) {

    const pad = n => String(n || '').padStart(2, '0');

    return `${ORGAN_CBD}/${body}/${pad(session)}/${pad(decision)}`;
}

// Official session label: ('CP', 8) -> "CP-VIII", ('CP', 7) -> "BS-VII", ('COP', 16) -> "COP 16"
export function formatSession(body, session) {

    // official symbols: COP I–XIII, CP-MOP I–VIII and EM-I are roman, later sessions arabic
    const isRoman = (body == BODY_COP && session < 14) || (body == BODY_CP && session < 9) || (body == BODY_EXCOP && session == 1);
    const number  = isRoman ? roman.romanize(session) : session;

    if(body == BODY_EXCOP) return `EM-${number}`;
    // official CP-MOP prefix: BS- for MOP I–VII, CP- from MOP VIII
    if(body == BODY_CP)    return `${session < 8 ? 'BS' : 'CP'}-${number}`;
    if(body == BODY_NP)    return `NP-${number}`;

    return `${body} ${number}`;
}

<<<<<<< HEAD
// Element item number -> letter: 1 -> "a"
export function formatItem(item) {
    return String.fromCharCode(96 + Number(item));
}

// Element subitem number -> lowercase roman: 7 -> "vii"
export function formatSubItem(subitem) {
    return roman.romanize(Number(subitem)).toLowerCase();
=======
//============================================================
// DEV-1696 - change-log entries (comment type 'decision-log')
//============================================================

const isEmpty = (v) => v === undefined || v === null || v === '';

// Resolves false when the entry could not be posted - the change itself is already saved, so never throws.
export async function postChangeLog(decisionApi, nodeCode, text) {

    if(!text) return true;

    try {
        await decisionApi.addChangeLog(nodeCode, text);
        return true;
    } catch(err) {
        console.error(err);
        return false;
    }
}

// Strips HTML for Before/After text. DOMParser never runs scripts nor loads resources.
export function htmlToText(html) {

    if(!html) return '';

    return new DOMParser().parseFromString(html, 'text/html').body.textContent.trim();
}

export function textChange(label, before, after) {

    if((before || '') === (after || '')) return null;

    return `${label}:\nBefore: ${before || '(empty)'}\nAfter: ${after || '(empty)'}`;
}

// One line (Before/After block for free text) per changed field.
// names[field](value) turns a tag identifier into its display name.
export function describeNodeChanges(before, after, names = {}) {

    return CHANGE_LOG_FIELDS.map(([field, label, kind]) => {

        const show = names[field] || ((v) => v);
        const a = before[field];
        const b = after[field];

        if(kind === 'text')     return textChange(label, a, b);
        if(kind === 'list')     return listChange(label, a, b, show);
        if(kind === 'timeline') return valueChange(label, formatTimeline(a), formatTimeline(b), show);

        return valueChange(label, a, b, show);

    }).filter(Boolean);
}

function valueChange(label, a, b, show) {

    if((isEmpty(a) && isEmpty(b)) || a === b) return null;

    return `${label}: ${isEmpty(a) ? '(none)' : show(a)} → ${isEmpty(b) ? '(none)' : show(b)}`;
}

function listChange(label, a, b, show) {

    a = a || [];
    b = b || [];

    const added   = b.filter(v => !a.includes(v)).map(v => `+ ${show(v)}`);
    const removed = a.filter(v => !b.includes(v)).map(v => `− ${show(v)}`);
    const changes = [...added, ...removed];

    return changes.length ? `${label}: ${changes.join('; ')}` : null;
}

function formatTimeline(timeline) {

    if(!timeline || !timeline.type) return null;

    const date = timeline.date instanceof Date ? timeline.date.toISOString().slice(0, 10) : timeline.date;

    return [TIMELINE_TYPES[timeline.type] || timeline.type, date, timeline.meeting].filter(Boolean).join(' ');
>>>>>>> rqk/feature/DEV-1696
}
