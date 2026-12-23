// The three tens (ashras) of Ramadan: duas, dhikr and one small action for
// every day of each ten.
//
// Dividing the month into "mercy, forgiveness, freedom from the Fire" comes
// from a narration of Salman al-Farisi (Ibn Khuzaymah 1887) that many scholars
// grade weak. The app shows it as a popular way to reflect on the month, never
// as a saying of the Prophet ﷺ, and every dua and virtue below has its own
// source from the Quran or an authentic hadith.
// REVIEW: have a scholar check the wording and the references before release.
import type { IconName } from '@/components/ui';
import type { PhaseId } from './ramadan';

export type AshraDua = { id: string; ar: string; latin: string; en: string; source: string; why: string };
export type AshraAction = { title: string; detail: string; source?: string; icon: IconName };
export type Ashra = {
  id: PhaseId;
  /** Why this ten is a time for this, from authentic texts. */
  virtue: { text: string; source: string }[];
  duas: AshraDua[];
  /** DHIKR preset ids for the counter, best first. */
  dhikr: string[];
  /** One action for each of the ten days, in order. */
  days: AshraAction[];
};

export const ABOUT_THE_TENS =
  'Many Muslims think of Ramadan in three tens: mercy, forgiveness, and freedom from the Fire. The narration behind this wording (Ibn Khuzaymah 1887) is graded weak by many scholars, so Noor uses it as a helpful way to plan the month, not as a hadith. Allah’s mercy, forgiveness and freedom from the Fire are sought in every night of Ramadan: “Allah has people He frees from the Fire, and that is every night” (Tirmidhi 682, Ibn Majah 1642).';

export const ASHRAS: Record<PhaseId, Ashra> = {
  rahmah: {
    id: 'rahmah',
    virtue: [
      { text: 'My mercy encompasses all things.', source: 'Al-A‘raf 7:156' },
      { text: 'The merciful are shown mercy by the Most Merciful. Be merciful to those on earth, and the One above the heavens will be merciful to you.', source: 'Tirmidhi 1924' },
      { text: 'When Ramadan comes, the gates of mercy are opened.', source: 'Muslim 1079' },
    ],
    duas: [
      {
        id: 'r-23-118',
        ar: 'رَّبِّ اغْفِرْ وَارْحَمْ وَأَنتَ خَيْرُ الرَّاحِمِينَ',
        latin: 'Rabbighfir warham wa anta khayrur-rahimin',
        en: 'My Lord, forgive and have mercy, and You are the best of those who show mercy.',
        source: 'Al-Mu’minun 23:118',
        why: 'Allah Himself taught this dua at the end of Surah Al-Mu’minun.',
      },
      {
        id: 'r-hayy',
        ar: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ',
        latin: 'Ya Hayyu ya Qayyum, bi-rahmatika astaghith',
        en: 'O Ever-Living, O Sustainer of all, by Your mercy I seek help.',
        source: 'Tirmidhi 3524',
        why: 'The Prophet ﷺ would say it when something worried him.',
      },
      {
        id: 'r-18-10',
        ar: 'رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',
        latin: 'Rabbana atina min ladunka rahmatan wa hayyi’ lana min amrina rashada',
        en: 'Our Lord, grant us mercy from Yourself and set our affair right for us.',
        source: 'Al-Kahf 18:10',
        why: 'The dua of the young men of the cave, as they began something new.',
      },
    ],
    dhikr: ['salawat', 'bihamdihi', 'rabbighfir'],
    days: [
      { icon: 'pencil-outline', title: 'Write your intention', detail: 'Why are you fasting this year, and what three things do you want from this Ramadan? Actions are by intentions.', source: 'Bukhari 1' },
      { icon: 'account-heart-outline', title: 'Make dua for your parents', detail: '“My Lord, have mercy on them as they raised me when I was small.”', source: 'Al-Isra 17:24' },
      { icon: 'phone-outline', title: 'Call a relative', detail: 'Someone you haven’t spoken to in a while. Mercy (rahm) is named from the ties of the womb.', source: 'Bukhari 5988' },
      { icon: 'food-variant', title: 'Feed a fasting person', detail: 'Share your iftar, even dates. You get their reward without it lessening theirs.', source: 'Tirmidhi 807' },
      { icon: 'emoticon-happy-outline', title: 'Be gentle all day', detail: 'No harsh words at home or work. Allah is gentle and loves gentleness in all things.', source: 'Muslim 2593' },
      { icon: 'hand-heart-outline', title: 'Give to someone in need', detail: 'The Prophet ﷺ was most generous in Ramadan, more than the blowing wind.', source: 'Bukhari 6' },
      { icon: 'paw', title: 'Kindness to animals', detail: 'Leave water out or feed a stray. A man was forgiven for giving water to a thirsty dog.', source: 'Bukhari 2363' },
      { icon: 'hospital-box-outline', title: 'Visit or message someone ill', detail: 'Whoever visits the sick is in the harvest of Jannah until he returns.', source: 'Muslim 2568' },
      { icon: 'silverware-fork-knife', title: 'Help with iftar at home', detail: 'The Prophet ﷺ would serve his family at home.', source: 'Bukhari 676' },
      { icon: 'account-child-outline', title: 'Teach a child something of Ramadan', detail: 'A dua, a story, or why we fast. Each of you is a shepherd.', source: 'Bukhari 893' },
    ],
  },
  maghfirah: {
    id: 'maghfirah',
    virtue: [
      { text: 'Whoever fasts Ramadan out of faith and hoping for reward, his past sins are forgiven.', source: 'Bukhari 38' },
      { text: 'Whoever stands (in prayer) in Ramadan out of faith and hoping for reward, his past sins are forgiven.', source: 'Bukhari 37' },
      { text: 'O My servants who have wronged themselves, do not despair of Allah’s mercy. Allah forgives all sins.', source: 'Az-Zumar 39:53' },
    ],
    duas: [
      {
        id: 'm-sayyid',
        ar: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
        latin: 'Allahumma anta rabbi, la ilaha illa ant, khalaqtani wa ana ‘abduk, wa ana ‘ala ‘ahdika wa wa‘dika mastata‘t, a‘udhu bika min sharri ma sana‘t, abu’u laka bi-ni‘matika ‘alayya, wa abu’u bi-dhanbi faghfir li, fa-innahu la yaghfirudh-dhunuba illa ant',
        en: 'O Allah, You are my Lord, there is no god but You. You created me and I am Your servant, and I keep Your covenant and promise as best I can. I seek refuge in You from the evil I have done. I acknowledge Your blessings on me and I acknowledge my sin, so forgive me, for none forgives sins but You.',
        source: 'Bukhari 6306',
        why: 'The Prophet ﷺ called it the best way to ask forgiveness. Said with certainty in the morning or evening, whoever dies that day or night is of the people of Jannah.',
      },
      {
        id: 'm-tub',
        ar: 'رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ، إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ',
        latin: 'Rabbighfir li wa tub ‘alayya, innaka antat-Tawwabur-Rahim',
        en: 'My Lord, forgive me and accept my repentance. You are the Accepter of repentance, the Most Merciful.',
        source: 'Abu Dawud 1516, Tirmidhi 3434',
        why: 'The Companions counted the Prophet ﷺ saying it 100 times in one sitting.',
      },
      {
        id: 'm-7-23',
        ar: 'رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ',
        latin: 'Rabbana zalamna anfusana wa in lam taghfir lana wa tarhamna lanakunanna minal-khasirin',
        en: 'Our Lord, we have wronged ourselves. If You do not forgive us and have mercy on us, we will surely be among the losers.',
        source: 'Al-A‘raf 7:23',
        why: 'The dua of Adam and Hawwa when they turned back to Allah.',
      },
    ],
    dhikr: ['tubalayya', 'astaghfirullah', 'bihamdihi'],
    days: [
      { icon: 'notebook-outline', title: 'An honest account', detail: 'Sit for five minutes and write what you want Allah to forgive. Then turn to Him: regret, stop, and resolve not to return.', source: 'At-Tahrim 66:8' },
      { icon: 'weather-sunset-up', title: 'Sayyid al-Istighfar, morning and evening', detail: 'The best words for asking forgiveness. Say them with certainty.', source: 'Bukhari 6306' },
      { icon: 'hand-peace', title: 'Forgive someone', detail: '“Let them pardon and overlook. Do you not love that Allah should forgive you?”', source: 'An-Nur 24:22' },
      { icon: 'counter', title: 'Istighfar 100 times', detail: 'The Prophet ﷺ asked Allah’s forgiveness 100 times a day.', source: 'Muslim 2702' },
      { icon: 'cash-refund', title: 'Settle what you owe', detail: 'A debt, a borrowed thing, a right you owe someone. Rights of people are not wiped away until they are returned or forgiven.', source: 'Bukhari 2449' },
      { icon: 'link-variant', title: 'Mend a broken tie', detail: 'Message the person you fell out with. The best of the two is the one who greets first.', source: 'Bukhari 6077' },
      { icon: 'mosque', title: 'Pray two rak‘ahs of repentance', detail: 'Make wudu well, pray two rak‘ahs and ask forgiveness: Allah forgives him.', source: 'Abu Dawud 1521, Tirmidhi 406' },
      { icon: 'account-voice-off', title: 'A day without backbiting', detail: 'Whoever does not leave false speech and acting on it, Allah has no need for him to leave his food and drink.', source: 'Bukhari 1903' },
      { icon: 'book-open-page-variant', title: 'Check your Quran pace', detail: 'Two-thirds of the month is ahead of the last ten. Catch up now so the last ten nights are free for qiyam.' },
      { icon: 'tent', title: 'Plan the last ten', detail: 'Leave from work, i‘tikaf if you can, and who you will wake for qiyam. The last ten start at Maghrib on day 20.', source: 'Bukhari 2024' },
    ],
  },
  najat: {
    id: 'najat',
    virtue: [
      { text: 'The Prophet ﷺ strove in the last ten more than at any other time.', source: 'Muslim 1175' },
      { text: 'When the last ten began, he would tighten his waist-wrap, spend the night in worship and wake his family.', source: 'Bukhari 2024' },
      { text: 'Whoever stands on Laylat al-Qadr out of faith and hoping for reward, his past sins are forgiven.', source: 'Bukhari 1901' },
    ],
    duas: [
      {
        id: 'n-afw',
        ar: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
        latin: 'Allahumma innaka ‘afuwwun tuhibbul-‘afwa fa‘fu ‘anni',
        en: 'O Allah, You are Pardoning and love to pardon, so pardon me.',
        source: 'Tirmidhi 3513',
        why: 'What the Prophet ﷺ taught Aisha (ra) to say if she found Laylat al-Qadr.',
      },
      {
        id: 'n-jannah',
        ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْجَنَّةَ وَأَعُوذُ بِكَ مِنَ النَّارِ',
        latin: 'Allahumma inni as’alukal-jannata wa a‘udhu bika minan-nar',
        en: 'O Allah, I ask You for Jannah and I seek refuge in You from the Fire.',
        source: 'Abu Dawud 792',
        why: 'The Prophet ﷺ said his own dua revolves around this.',
      },
      {
        id: 'n-2-201',
        ar: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
        latin: 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina ‘adhaban-nar',
        en: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
        source: 'Al-Baqarah 2:201, Bukhari 6389',
        why: 'The dua the Prophet ﷺ made most often.',
      },
    ],
    dhikr: ['afw', 'tahlil', 'astaghfirullah'],
    days: [
      { icon: 'calendar-star', title: 'Night 21: begin strong', detail: 'Pray Isha and Taraweeh, then give sadaqah tonight, so that you give on every one of the ten nights.' },
      { icon: 'alarm', title: 'Wake your family', detail: 'The Prophet ﷺ woke his family in the last ten. Set alarms for the last third for everyone.', source: 'Bukhari 2024' },
      { icon: 'star-four-points', title: 'Night 23: the Qadr dua', detail: 'Make “Allahumma innaka ‘afuwwun…” your main dua for the night.', source: 'Tirmidhi 3513' },
      { icon: 'tent', title: 'I‘tikaf, even for a few hours', detail: 'Stay in the masjid with Quran, dhikr and dua, away from your phone.', source: 'Bukhari 2026' },
      { icon: 'star-four-points', title: 'Night 25: pray in the last third', detail: 'Allah descends each night in the last third and asks: who is calling on Me, that I may answer?', source: 'Bukhari 1145' },
      { icon: 'hand-coin-outline', title: 'Pay Zakat al-Fitr early', detail: 'It may be given a day or two before Eid so it reaches people in time.', source: 'Bukhari 1511' },
      { icon: 'star-four-points', title: 'Night 27: seek it', detail: 'Many hope for it most tonight (Muslim 762). Still give every odd night your all.' },
      { icon: 'account-multiple-outline', title: 'Pray for others', detail: 'Make dua for someone in their absence: an angel says “And for you the same.”', source: 'Muslim 2733' },
      { icon: 'star-four-points', title: 'Night 29: finish well', detail: 'Deeds are judged by their endings. Keep the same effort until the last night.', source: 'Bukhari 6607' },
      { icon: 'party-popper', title: 'Prepare for Eid', detail: 'Takbir from the moon sighting, ghusl, your best clothes, dates before the Eid prayer.', source: 'Bukhari 953' },
    ],
  },
};

/** The action for this Ramadan day (1–30) within its ten. */
export const actionOf = (day: number) => {
  const d = Math.max(1, Math.min(30, day));
  const id: PhaseId = d <= 10 ? 'rahmah' : d <= 20 ? 'maghfirah' : 'najat';
  return { ashra: ASHRAS[id], index: (d - 1) % 10, action: ASHRAS[id].days[(d - 1) % 10] };
};
