---
title: "X stops counting predicted replies, shares and clicks on posts that fish for them"
summary: "X's published code now switches off part of a post's ranking score when its systems label the post as made to drive replies, shares or clicks."
platform: x
kind: algorithm
announced: 2026-12-04
published: 2026-12-24
confirmed: official
impact: medium
whoItAffects: "Anyone who posts on X and asks people to reply, share or click."
forYou:
  - "If X labels your post as built to drive replies, the replies it expects you to get stop helping you in the Home feed. Shares and clicks work the same way."
  - "It only removes the part you were fishing for. Predicted likes, reposts and the rest of your score still count."
  - "Share bait costs more. X's code also gives those posts a spam label, and X says that label hides a post from recommendations to people who don't follow you."
  - "X hasn't said which phrases set it off, so don't trust lists of banned words."
doThis:
  - "Cut lines like \"reply YES\" or \"share this with a friend.\" Give people an opinion or a real question to react to instead."
  - "Look at X's Under the Hood report on your account to see which labels your posts have picked up."
sources:
  - title: "x-algorithm, Dec 4, 2026 release: the ranking switch turned on"
    url: https://github.com/xai-org/x-algorithm/commit/e7afa63da5c74739873b29ba8eda293a731f5d78
    publisher: X (xai-org on GitHub)
    date: 2026-12-04
    official: true
  - title: "Under the Hood label descriptions"
    url: https://github.com/xai-org/x-algorithm/blob/7e15606a396122627075f34345461fa9090c8ac2/under-the-hood/strato/lib/underTheHoodLabels.strato
    publisher: X (xai-org on GitHub)
    date: 2026-12-23
    official: true
  - title: "X turned on the penalty for posts that ask for replies, shares or clicks"
    url: https://thexalgorithmbook.com/updates/x-turned-on-engagement-ask-penalty-december-4-2026
    publisher: The X Algorithm Book
    date: 2026-12-04
guide: /algorithms/x-open-source/
---

X didn't post about this one. It shows up in the feed code X publishes: in the Dec 4, 2026 release, a setting that leaves "ineligible" engagement out of a post's score went from off to on. It was still on in the Dec 23 release.

X's descriptions of the three labels spell out the effect. A post "that may be intended to artificially drive replies" gets this: "Predicted replies are not counted when ranking this post in the Home timeline." The share label reads the same way for shares. For clicks, "predicted clicks into the post and time spent viewing it after clicking are not counted."

Two details from the code. A post labeled for driving replies gets the clicks label too. A post labeled for driving shares also gets a spam label, which X describes as "Post hidden from recommendations to non-followers."

The labels come from automated systems. X hasn't published the instructions they follow, and hasn't said how many posts get labeled.
