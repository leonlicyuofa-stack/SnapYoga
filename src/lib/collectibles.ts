// Awarding earned collectibles.
//
// collectedIds lives on the user's profile document, so an award is a single
// arrayUnion. arrayUnion is idempotent: re-awarding something the user already
// has is a no-op, which means callers never need to check first — "award the
// first-analysis block on every analysis" is correct and costs one write.
//
// Awards are always secondary to whatever the user was actually doing. A failed
// award must never surface as a failed analysis, so callers use awardQuietly.

import { firestore } from '@/lib/firebase/clientApp';
import { collection, doc, updateDoc, arrayUnion, getCountFromServer } from 'firebase/firestore';

/** Grant one or more collectibles. Safe to call with ids the user already holds. */
export async function awardCollectibles(uid: string, ...ids: string[]): Promise<void> {
  if (!ids.length) return;
  await updateDoc(doc(firestore, 'users', uid), { collectedIds: arrayUnion(...ids) });
}

/** Fire-and-forget award: logs on failure, never rejects, never blocks the caller. */
export function awardQuietly(uid: string, ...ids: string[]): void {
  awardCollectibles(uid, ...ids).catch(err => {
    console.error('[collectibles] could not award', ids.join(', '), err);
  });
}

/**
 * Everything a completed pose analysis can earn, resolved in one write.
 * `when` is injectable so the before-8am rule can be tested without waiting
 * for morning.
 */
export async function awardForAnalysis(uid: string, score: number, when: Date = new Date()): Promise<void> {
  const earned = ['first_analysis_block'];                           // Insight Block
  if (score >= 100) earned.push('perfect_score_wheel');              // Wheel of Perfection
  if (when.getHours() < 8) earned.push('early_bird_blanket');        // Grip Socks

  // Towel of Tenacity — five analyses. Counted server-side rather than read
  // down, so the cost does not grow with the user's history.
  try {
    const snap = await getCountFromServer(collection(firestore, 'users', uid, 'poseAnalyses'));
    if (snap.data().count >= 5) earned.push('five_analyses_towel');
  } catch (err) {
    console.error('[collectibles] could not count analyses for the tenacity towel', err);
  }

  await awardCollectibles(uid, ...earned);
}
