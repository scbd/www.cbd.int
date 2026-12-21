import roman from 'romans';
import { ORGAN_CBD, BODY_COP, BODY_EXCOP, BODY_CP, BODY_NP } from '../data/treaties.js';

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

// Element item number -> letter: 1 -> "a"
export function formatItem(item) {
    return String.fromCharCode(96 + Number(item));
}

// Element subitem number -> lowercase roman: 7 -> "vii"
export function formatSubItem(subitem) {
    return roman.romanize(Number(subitem)).toLowerCase();
}
