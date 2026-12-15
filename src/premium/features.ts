// Single source of truth for which parts of the app are free and which are paid.
// To move a feature between tiers, change it here only.

export type Tier = 'free' | 'premium';

export const FEATURES = {
  // Free: everything a person needs to keep the month itself
  quran: { tier: 'free', title: 'Quran reader, bookmarks & favorites' },
  khatamPlan: { tier: 'free', title: 'Ramadan khatam plan' },
  azkar: { tier: 'free', title: 'Azkar with daily progress' },
  tasbih: { tier: 'free', title: 'Tasbih' },
  sakinah: { tier: 'free', title: 'Sakinah: free tracks & breathing' },

  // Paid (Tariq+)
  tasbihBeads: { tier: 'premium', title: 'All tasbih bead styles' },
  nearbyUnlimited: { tier: 'premium', title: 'The Ummah: posts, members and messages' },
  sakinahFull: { tier: 'premium', title: 'All Sakinah tracks' },
  tahajjud: { tier: 'premium', title: 'Suhoor & night-prayer alarms' },
  buddyUnlimited: { tier: 'premium', title: 'Unlimited buddy streaks' },
  advancedLedger: { tier: 'premium', title: 'Prayer qada ledger & analytics' },
} as const satisfies Record<string, { tier: Tier; title: string }>;

export type FeatureId = keyof typeof FEATURES;

export const isPremiumFeature = (id: FeatureId) => FEATURES[id].tier === 'premium';

/** Bead styles anyone can use; the rest need Tariq+. */
export const FREE_BEADS = ['olive', 'aqeeq'];

/** Free users can keep up to this many buddy streaks at once. */
export const FREE_BUDDIES = 3;

/** Length of the free trial offered on the paywall. */
export const TRIAL_DAYS = 3;
