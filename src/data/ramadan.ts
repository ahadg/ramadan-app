// What makes each part of Ramadan special: the three tens, the last ten nights,
// historical days and the Sunnah of the month. Sources are given so the content
// can be checked; review with a scholar before release.
import type { IconName } from '@/components/ui';
import { phaseColors } from '@/theme/tokens';

export type PhaseId = 'rahmah' | 'maghfirah' | 'najat';

export type Phase = { id: PhaseId; title: string; arabic: string; meaning: string; days: [number, number]; focus: string; note: string };

// The "first ten mercy, middle ten forgiveness, last ten freedom from the Fire"
// wording comes from a narration graded weak (Ibn Khuzaymah 1887), so the app
// presents it as a popular way of reflecting, not as a hadith.
export const PHASES: Phase[] = [
  { id: 'rahmah', title: 'Days of Mercy', arabic: 'رَحْمَة', meaning: 'Rahmah', days: [1, 10], focus: 'Settle your routine: suhoor, five prayers on time, Taraweeh, a daily Quran portion.', note: 'Ask Allah for His mercy, and show mercy to family, neighbours and those in need.' },
  { id: 'maghfirah', title: 'Days of Forgiveness', arabic: 'مَغْفِرَة', meaning: 'Maghfirah', days: [11, 20], focus: 'Increase istighfar, mend broken ties, keep your Quran pace for khatam.', note: 'Whoever fasts Ramadan with faith and seeking reward has his past sins forgiven (Bukhari 38).' },
  { id: 'najat', title: 'Days of Freedom', arabic: 'نَجَاة', meaning: 'Itq min an-Nar', days: [21, 30], focus: 'The best ten nights. Qiyam, i‘tikaf, the Qadr dua, and give on every night.', note: 'The Prophet ﷺ strove in the last ten more than at any other time (Muslim 1175).' },
];

export const phaseOf = (day: number): Phase => PHASES[Math.min(2, Math.floor((Math.max(1, day) - 1) / 10))];
export const phaseColor = (day: number) => phaseColors[phaseOf(day).id];

/** Nights are counted the Islamic way: night 21 is the night before the 21st day. */
export const isOddNight = (night: number) => night >= 21 && night % 2 === 1;
export const isLastTen = (n: number) => n >= 21;

export type Significance = { title: string; detail: string; source?: string; icon: IconName; kind: 'event' | 'virtue' | 'sunnah' | 'night' };

/** Historical and devotional notes tied to a day (or the night before it). */
export const SIGNIFICANCE: Record<number, Significance[]> = {
  1: [
    { kind: 'virtue', icon: 'door-open', title: 'The gates of Jannah open', detail: 'When Ramadan begins, the gates of Paradise are opened, the gates of the Fire closed and the devils chained.', source: 'Bukhari 1899, Muslim 1079' },
    { kind: 'sunnah', icon: 'moon-waxing-crescent', title: 'First Taraweeh', detail: 'Taraweeh starts on the night before the first fast. Standing in Ramadan with faith and hope of reward brings forgiveness.', source: 'Bukhari 37' },
  ],
  3: [{ kind: 'event', icon: 'flower-outline', title: 'Passing of Fatimah (ra)', detail: 'Many historians place the passing of Fatimah az-Zahra, daughter of the Prophet ﷺ, on 3 Ramadan 11 AH.' }],
  10: [{ kind: 'event', icon: 'heart-outline', title: 'Passing of Khadijah (ra)', detail: 'Khadijah bint Khuwaylid, the first to believe and the Prophet’s ﷺ greatest support, passed away in Ramadan, 10 years after prophethood: the Year of Sorrow.' }],
  15: [{ kind: 'event', icon: 'baby-face-outline', title: 'Birth of Al-Hasan (ra)', detail: 'Al-Hasan ibn Ali, grandson of the Prophet ﷺ, was born in the middle of Ramadan, 3 AH.' }],
  17: [
    { kind: 'event', icon: 'sword-cross', title: 'Battle of Badr', detail: '313 believers met an army three times their size on 17 Ramadan 2 AH. Allah called it Yawm al-Furqan, the Day of Criterion.', source: 'Al-Anfal 8:41' },
  ],
  20: [
    { kind: 'event', icon: 'gate', title: 'Conquest of Makkah', detail: 'In Ramadan 8 AH the Prophet ﷺ entered Makkah almost without fighting, forgave its people and cleared the Ka‘bah of idols.' },
    { kind: 'sunnah', icon: 'tent', title: 'I‘tikaf begins', detail: 'The Prophet ﷺ spent the last ten days in i‘tikaf in the masjid. Those observing it enter before sunset on the 20th.', source: 'Bukhari 2026' },
  ],
  21: [{ kind: 'event', icon: 'candle', title: 'Passing of Ali (ra)', detail: 'Ali ibn Abi Talib, the fourth caliph, passed away in Ramadan 40 AH.' }],
  27: [{ kind: 'night', icon: 'star-four-points', title: 'The 27th night', detail: 'Ubayy ibn Ka‘b swore it is the 27th night, and many hope for it most. Still seek every odd night.', source: 'Muslim 762' }],
  29: [{ kind: 'sunnah', icon: 'moon-new', title: 'Look for the moon', detail: 'Fast when you see the crescent and end the fast when you see it. Check with your local masjid tonight.', source: 'Bukhari 1909' }],
  30: [
    { kind: 'sunnah', icon: 'hand-coin-outline', title: 'Zakat al-Fitr', detail: 'Pay it before the Eid prayer, for yourself and those you support. It purifies the fast and feeds the poor.', source: 'Bukhari 1503, Abu Dawud 1609' },
    { kind: 'sunnah', icon: 'party-popper', title: 'Prepare for Eid', detail: 'Takbir from the sighting of the moon, ghusl, best clothes, eat dates before the Eid prayer, and take a different road home.', source: 'Bukhari 953' },
  ],
};

/** Notes that hold for every night of the last ten. */
export const LAST_TEN_NIGHT: Significance[] = [
  { kind: 'night', icon: 'star-shooting-outline', title: 'Seek Laylat al-Qadr', detail: 'Seek it in the odd nights of the last ten.', source: 'Bukhari 2017' },
  { kind: 'virtue', icon: 'infinity', title: 'Better than 1000 months', detail: 'A night of worship better than over 83 years. The angels and Jibril descend; it is peace until dawn.', source: 'Al-Qadr 97:1–5' },
];

/** The dua the Prophet ﷺ taught Aisha (ra) for Laylat al-Qadr. */
export const QADR_DUA = {
  ar: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
  latin: 'Allahumma innaka ‘afuwwun tuhibbul-‘afwa fa‘fu ‘anni',
  en: 'O Allah, You are Pardoning and love to pardon, so pardon me.',
  source: 'Tirmidhi 3513',
};

/** One reflection per day of Ramadan: a theme, an ayah to sit with, and a small deed. */
export type DayTheme = { day: number; theme: string; ayah: string; ref: [number, number]; deed: string };

export const DAY_THEMES: DayTheme[] = [
  { day: 1, theme: 'Intention', ref: [2, 183], ayah: 'O you who believe, fasting is prescribed for you as it was for those before you, that you may attain taqwa.', deed: 'Write down three things you want Ramadan to change in you.' },
  { day: 2, theme: 'The month of the Quran', ref: [2, 185], ayah: 'The month of Ramadan in which the Quran was revealed, a guidance for mankind.', deed: 'Set your khatam plan and read today’s portion.' },
  { day: 3, theme: 'Allah is near', ref: [2, 186], ayah: 'When My servants ask you about Me, I am near. I answer the call of the caller when he calls Me.', deed: 'Make a long dua before iftar, the fasting person’s dua is not turned back.' },
  { day: 4, theme: 'Prayer', ref: [2, 238], ayah: 'Guard the prayers, and the middle prayer, and stand before Allah devoutly.', deed: 'Pray all five on time, with the Sunnah before Fajr.' },
  { day: 5, theme: 'Patience', ref: [2, 153], ayah: 'Seek help through patience and prayer. Allah is with the patient.', deed: 'When provoked today, say “I am fasting”.' },
  { day: 6, theme: 'Gratitude', ref: [14, 7], ayah: 'If you are grateful, I will surely increase you.', deed: 'Thank three people who helped you this year.' },
  { day: 7, theme: 'Family', ref: [17, 24], ayah: 'Lower to them the wing of humility out of mercy and say: My Lord, have mercy on them.', deed: 'Call or serve your parents. Make dua for them by name.' },
  { day: 8, theme: 'Charity', ref: [2, 261], ayah: 'The example of those who spend in the way of Allah is like a seed that grows seven ears.', deed: 'Give something today, however small.' },
  { day: 9, theme: 'Speech', ref: [33, 70], ayah: 'O you who believe, fear Allah and speak words of truth.', deed: 'No backbiting today. Fasting is a shield.' },
  { day: 10, theme: 'Mercy', ref: [7, 156], ayah: 'My mercy encompasses all things.', deed: 'Feed a fasting person, you share in their reward.' },
  { day: 11, theme: 'Repentance', ref: [39, 53], ayah: 'Do not despair of the mercy of Allah. Allah forgives all sins.', deed: 'Say Sayyid al-Istighfar morning and evening.' },
  { day: 12, theme: 'Forgiving others', ref: [24, 22], ayah: 'Let them pardon and overlook. Would you not love that Allah should forgive you?', deed: 'Forgive one person in your heart, and tell them if you can.' },
  { day: 13, theme: 'Trust in Allah', ref: [65, 3], ayah: 'Whoever relies upon Allah, He is sufficient for him.', deed: 'Hand one worry to Allah in sujood.' },
  { day: 14, theme: 'Remembrance', ref: [13, 28], ayah: 'Verily, in the remembrance of Allah do hearts find rest.', deed: 'Complete 100 SubhanAllahi wa bihamdihi.' },
  { day: 15, theme: 'Halfway', ref: [94, 5], ayah: 'Indeed, with hardship comes ease.', deed: 'Review your goals. Catch up on your khatam.' },
  { day: 16, theme: 'Humility', ref: [25, 63], ayah: 'The servants of the Most Merciful walk upon the earth humbly.', deed: 'Do a quiet deed that only Allah sees.' },
  { day: 17, theme: 'Badr: victory from Allah', ref: [3, 123], ayah: 'Allah had already given you victory at Badr while you were few.', deed: 'Read the story of Badr with your family.' },
  { day: 18, theme: 'Brotherhood', ref: [49, 10], ayah: 'The believers are but brothers, so make peace between your brothers.', deed: 'Reconcile two people, or reach out to someone you lost touch with.' },
  { day: 19, theme: 'Sincerity', ref: [98, 5], ayah: 'They were not commanded except to worship Allah, sincere to Him in religion.', deed: 'Renew your intention before each act today.' },
  { day: 20, theme: 'Conquest of the heart', ref: [110, 1], ayah: 'When the victory of Allah has come and the conquest.', deed: 'Plan your last ten: qiyam times, i‘tikaf, daily sadaqah.' },
  { day: 21, theme: 'Night of Decree', ref: [97, 3], ayah: 'The Night of Decree is better than a thousand months.', deed: 'Pray qiyam tonight and repeat the Qadr dua.' },
  { day: 22, theme: 'The Quran’s descent', ref: [44, 3], ayah: 'We sent it down during a blessed night.', deed: 'Read your portion slowly, with meaning.' },
  { day: 23, theme: 'Standing at night', ref: [73, 6], ayah: 'The rising by night is most potent and suitable for words.', deed: 'Wake in the last third, even for two rak‘ahs.' },
  { day: 24, theme: 'Hope', ref: [2, 218], ayah: 'Those who believed and strove, they hope for the mercy of Allah.', deed: 'Give sadaqah every night of the last ten.' },
  { day: 25, theme: 'Paradise', ref: [3, 133], ayah: 'Hasten to forgiveness from your Lord and a garden as wide as the heavens and earth.', deed: 'Ask Allah for Al-Firdaws by name.' },
  { day: 26, theme: 'The scale', ref: [99, 7], ayah: 'Whoever does an atom’s weight of good will see it.', deed: 'Count small deeds: a smile, a glass of water, a kind word.' },
  { day: 27, theme: 'Peace until dawn', ref: [97, 5], ayah: 'Peace it is until the emergence of dawn.', deed: 'Spend the night in prayer, Quran and dua.' },
  { day: 28, theme: 'Steadfastness', ref: [41, 30], ayah: 'Those who said “Our Lord is Allah” and then remained steadfast.', deed: 'Choose one habit to keep after Ramadan.' },
  { day: 29, theme: 'Completion', ref: [2, 185], ayah: 'That you complete the period and glorify Allah for guiding you.', deed: 'Finish your khatam and make the dua of completion.' },
  { day: 30, theme: 'Gratitude for Ramadan', ref: [2, 185], ayah: '…and perhaps you will be grateful.', deed: 'Pay Zakat al-Fitr and say the Eid takbir.' },
];

export const themeOf = (day: number) => DAY_THEMES[Math.max(1, Math.min(30, day)) - 1];

/** Sunnahs of the fasting day, shown on Home around suhoor and iftar. */
export const SUNNAH_OF_FASTING: { when: 'suhoor' | 'iftar' | 'day'; text: string; source: string }[] = [
  { when: 'suhoor', text: 'Take suhoor, for in suhoor there is blessing.', source: 'Bukhari 1923' },
  { when: 'suhoor', text: 'Delay suhoor close to Fajr.', source: 'Bukhari 1921' },
  { when: 'iftar', text: 'Hasten to break the fast once the sun has set.', source: 'Bukhari 1957' },
  { when: 'iftar', text: 'Break the fast with fresh dates, or dry dates, or water.', source: 'Abu Dawud 2356' },
  { when: 'iftar', text: 'Whoever feeds a fasting person gets the same reward, without lessening theirs.', source: 'Tirmidhi 807' },
  { when: 'day', text: 'If someone insults you, say: “I am fasting.”', source: 'Bukhari 1904' },
  { when: 'day', text: 'Umrah in Ramadan equals Hajj in reward.', source: 'Bukhari 1782' },
  { when: 'day', text: 'In Jannah there is a gate called Ar-Rayyan; only those who fast enter it.', source: 'Bukhari 1896' },
];

/** Daily deeds tracked on the Journey tab. */
export type DeedId = 'fast' | 'prayers' | 'taraweeh' | 'quran' | 'dhikr' | 'dua' | 'sadaqah' | 'qiyam';

export const DEEDS: { id: DeedId; label: string; icon: IconName; lastTenOnly?: boolean }[] = [
  { id: 'fast', label: 'Fasted', icon: 'food-off-outline' },
  { id: 'prayers', label: '5 prayers', icon: 'mosque' },
  { id: 'taraweeh', label: 'Taraweeh', icon: 'weather-night' },
  { id: 'quran', label: 'Quran portion', icon: 'book-open-page-variant' },
  { id: 'dhikr', label: 'Dhikr', icon: 'fingerprint' },
  { id: 'dua', label: 'Iftar dua', icon: 'hands-pray' },
  { id: 'sadaqah', label: 'Sadaqah', icon: 'hand-heart-outline' },
  { id: 'qiyam', label: 'Qiyam / Tahajjud', icon: 'star-crescent', lastTenOnly: true },
];

export const deedsFor = (day: number) => DEEDS.filter((d) => !d.lastTenOnly || isLastTen(day));
