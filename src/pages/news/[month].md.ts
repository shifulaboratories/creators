import type { APIRoute, GetStaticPaths } from 'astro';
import { getRoundups, roundupMarkdown } from '../../lib/roundups';
import { SITE } from '../../lib/markdown';

// Markdown copy of each monthly roundup, for people's own AI tools.
export const getStaticPaths: GetStaticPaths = async () => (await getRoundups()).map((r) => ({ params: { month: r.month }, props: { r } }));

export const GET: APIRoute = ({ props }) =>
	new Response(roundupMarkdown(props.r, SITE), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
