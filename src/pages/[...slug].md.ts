import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { toMarkdown, isPublic } from '../lib/markdown';

export const getStaticPaths: GetStaticPaths = async () => {
	const all = await getCollection('docs');
	return all.filter(isPublic).map((entry) => ({ params: { slug: entry.id }, props: { entry, all } }));
};

export const GET: APIRoute = ({ props }) =>
	new Response(toMarkdown(props.entry, props.all), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
