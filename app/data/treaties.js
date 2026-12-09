// Treaty codes - same values as gaia constants/treaties.js
export const TREATY_CBD       = 'XXVII8';
export const TREATY_BIOSAFETY = 'XXVII8a';
export const TREATY_ABS       = 'XXVII8b';

// Organ: 1st element of the decision code (https://research.un.org/en/docs/symbols)
export const ORGAN_CBD = 'CBD';

// Decision bodies
export const BODY_COP   = 'COP';
export const BODY_EXCOP = 'EXCOP';
export const BODY_CP    = 'CP';
export const BODY_NP    = 'NP';

// Treaty of each supported decision body
export const BODY_TREATIES = {
    [BODY_COP]  : TREATY_CBD,
    [BODY_EXCOP]: TREATY_CBD,
    [BODY_CP]   : TREATY_BIOSAFETY,
    [BODY_NP]   : TREATY_ABS,
};

// Display name of each supported decision body
export const BODY_NAMES = {
    [BODY_COP]  : 'Conference of the Parties (COP)',
    [BODY_EXCOP]: 'Extraordinary Meeting of the Conference of the Parties (ExCOP)',
    [BODY_CP]   : 'Conference of the Parties serving as the meeting of the Parties to the Cartagena Protocol (CP-MOP)',
    [BODY_NP]   : 'Conference of the Parties serving as the meeting of the Parties to the Nagoya Protocol (NP-MOP)',
};
