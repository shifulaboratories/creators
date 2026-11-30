/**
 * Data for the "make content that travels" course in /algorithms/.
 * Research figures are quoted from the papers; every made-up example is marked
 * illustrative where it renders.
 */

/**
 * Berger & Milkman, "What Makes Online Content Viral?", Journal of Marketing
 * Research, 2012: 6,956 New York Times articles (Aug 30 to Nov 30, 2008),
 * outcome = made the most-emailed list. x = how positive (0 to 100),
 * y = how activating / high-arousal (0 to 100); positions are our sketch.
 */
export const emotions = [
	{
		key: 'awe',
		label: 'Awe',
		x: 82,
		y: 82,
		effect: 'up',
		finding: 'Articles that inspired more awe were more likely to be widely shared: one standard deviation more awe raised the odds of making the most-emailed list by 30%.',
		make: 'Show something bigger than everyday life: a skill at its peak, a place, a transformation, a scale people can’t picture.',
		watch: 'Awe needs a payoff you actually show. Promising it in the hook and never delivering is clickbait.',
	},
	{
		key: 'useful',
		label: 'Useful',
		x: 62,
		y: 52,
		effect: 'up',
		finding: 'Practically useful articles were shared more, even after accounting for emotion.',
		make: 'The one fix, the template, the list people screenshot. Useful posts get sent with “you need this.”',
		watch: 'Useful is easy to copy. Make yours the clearest or the most specific.',
	},
	{
		key: 'surprise',
		label: 'Surprise',
		x: 58,
		y: 72,
		effect: 'up',
		finding: 'More surprising and more interesting articles were more likely to make the most-emailed list.',
		make: 'Lead with the thing people assume, then show why it’s wrong. A real twist, not a fake one.',
		watch: 'If the twist is invented for the hook, viewers notice and leave.',
	},
	{
		key: 'anger',
		label: 'Anger',
		x: 14,
		y: 88,
		effect: 'up',
		finding: 'Anger raised sharing too: one standard deviation more anger raised the odds of making the most-emailed list by 34%.',
		make: 'Righteous anger on someone’s behalf (a scam exposed, an unfair rule) travels. Anger at your own audience doesn’t.',
		watch: 'Anger also earns mutes, blocks and reports, which feeds count against you. On X a report weighs −234 against a like’s 0.708.',
	},
	{
		key: 'anxiety',
		label: 'Anxiety',
		x: 24,
		y: 74,
		effect: 'up',
		finding: 'Anxiety-inducing articles were also more viral. It is high-arousal, like awe and anger.',
		make: 'A real risk your audience faces, plus what to do about it. “Check this setting before your next brand deal.”',
		watch: 'Fear without a fix feels like bait. Always give the way out.',
	},
	{
		key: 'sad',
		label: 'Sadness',
		x: 22,
		y: 18,
		effect: 'down',
		finding: 'Sadder articles were less likely to be shared. Sadness is a low-arousal emotion: it quiets people down rather than moving them to act.',
		make: 'Sad stories can still work when they turn: grief into gratitude, loss into a lesson, a fundraiser people can join.',
		watch: 'Pure sadness gets watched and felt, then not sent.',
	},
	{
		key: 'calm',
		label: 'Calm',
		x: 78,
		y: 22,
		effect: 'flat',
		finding: 'The paper found positive content was shared more overall, but arousal mattered on top of that: the activating emotions beat the quiet ones.',
		make: 'Cozy and calm content can build loyal viewers who come back. Just don’t expect it to be sent as often.',
		watch: 'If you make calm content, lean on the other steps: finishing and coming back.',
	},
];
