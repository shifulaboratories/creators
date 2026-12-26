/** Which pages get Save and Mark as done: real guides, not section fronts or About pages. */
/** Look-things-up pages, not something you read once: no read time, no Mark as done, no swipe to the next guide. */
export const isReferenceId = (id: string) => /^(stack\/directory|team\/agency-directory|team\/rosters|platforms\/compare|deals\/clause-library)(\/|$)/.test(id);

export const isGuideId = (id: string) => id.includes('/') && !id.endsWith('/index') && !/^(about|resources|jobs|start|learn|get-paid)\//.test(id) && id !== '404';
