/** Which pages get Save and Mark as done: real guides, not section fronts or About pages. */
export const isGuideId = (id: string) => id.includes('/') && !id.endsWith('/index') && !/^(about|resources|jobs|start|learn|get-paid)\//.test(id) && id !== '404';
