// Where Lunamill keeps its own files in a repository.

export const FOLDER = ".lunamill";
export const CONFIG_FILE = `${FOLDER}/config.yaml`;
export const LOCK_FILE = `${FOLDER}/config.lock`;
export const CHOICES_FILE = `${FOLDER}/choices.yaml`;
export const RULES_FILE = `${FOLDER}/rules.md`;
export const CHANGE_TYPES_FILE = `${FOLDER}/change-types.md`;
export const APPROVAL_POLICIES = `${FOLDER}/approval-policies`;
/** The line in `CLAUDE.md` that imports the rules. */
export const IMPORT_LINE = `@${RULES_FILE}`;
