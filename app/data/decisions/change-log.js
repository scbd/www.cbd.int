// DEV-1696 - change-log entries shown in the Programme Officers comments panel (comment type 'decision-log').

// Node fields, in edit-form order: [field, label, kind]
export const CHANGE_LOG_FIELDS = [
    ['annex',         'Annex',                 'value'],
    ['section',       'Section',               'value'],
    ['paragraph',     'Paragraph',             'value'],
    ['item',          'Item',                  'value'],
    ['subitem',       'Sub-item',              'value'],
    ['type',          'Type of decision',      'value'],
    ['statuses',      'Statuses',              'list'],
    ['statusInfo',    'Status info',           'text'],
    ['subjects',      'Subjects',              'list'],
    ['timeline',      'Timeline',              'timeline'],
    ['actors',        'Actors',                'list'],
    ['actorInfo',     'Actor info',            'text'],
    ['gbfGoals',      'GBF goals',             'list'],
    ['gbfTargets',    'GBF targets',           'list'],
    ['aichiTargets',  'Aichi targets',         'list'],
    ['decisions',     'Related decisions',     'list'],
    ['documents',     'Related documents',     'list'],
    ['meetings',      'Related meetings',      'list'],
    ['notifications', 'Related notifications', 'list'],
    ['outcomes',      'Outcomes',              'list'],
    ['notes',         'Notes',                 'text'],
];

export const TIMELINE_TYPES = { date: 'By date', meeting: 'By meeting', continuous: 'Continuous' };

export const LOG_FAILED_WARNING = 'Your change was saved, but it could not be recorded in the change log.';
