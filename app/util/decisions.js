import { ORGAN_CBD } from '../data/treaties.js';

// ('COP', 16, 1) -> "CBD/COP/16/01". Same format as gaia decisions buildCode.
export function buildDecisionCode(body, session, decision) {

    const pad = n => String(n || '').padStart(2, '0');

    return `${ORGAN_CBD}/${body}/${pad(session)}/${pad(decision)}`;
}
