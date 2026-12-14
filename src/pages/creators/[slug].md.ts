import type { APIRoute, GetStaticPaths } from 'astro';
import { loadDirectory, type DirectoryEntry } from '../../lib/creators';
import { creatorMarkdown } from '../../lib/creator-markdown';

export const getStaticPaths: GetStaticPaths = async () => (await loadDirectory()).map((c) => ({ params: { slug: c.id }, props: { c } }));

export const GET: APIRoute = ({ props }) =>
	new Response(creatorMarkdown(props.c as DirectoryEntry), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
