// Duas for Ramadan and everyday life, with sources. Review wording with a
// scholar or a verified source before release.
import type { IconName } from '@/components/ui';

export type Dua = { id: string; title: string; ar: string; latin: string; en: string; source: string; when?: string };
export type DuaCategory = { id: string; title: string; icon: IconName; color: string; duas: Dua[] };

export const DUA_CATEGORIES: DuaCategory[] = [
  {
    id: 'ramadan',
    title: 'Ramadan',
    icon: 'moon-waning-crescent',
    color: '#EEC14A',
    duas: [
      {
        id: 'hilal',
        title: 'Seeing the new moon',
        ar: 'اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْيُمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ، رَبِّي وَرَبُّكَ اللَّهُ',
        latin: 'Allahumma ahillahu ‘alayna bil-yumni wal-iman, was-salamati wal-islam, rabbi wa rabbuk-Allah',
        en: 'O Allah, bring it over us with blessing and faith, safety and Islam. My Lord and your Lord is Allah.',
        source: 'Tirmidhi 3451',
        when: 'On sighting the crescent',
      },
      {
        id: 'iftar',
        title: 'Breaking the fast',
        ar: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
        latin: 'Dhahaba adh-dhama’u wabtallatil-‘uruq, wa thabatal-ajru in sha’ Allah',
        en: 'The thirst is gone, the veins are moistened, and the reward is certain, if Allah wills.',
        source: 'Abu Dawud 2357',
        when: 'At iftar, after the first sip',
      },
      {
        id: 'host',
        title: 'For those who host your iftar',
        ar: 'أَفْطَرَ عِنْدَكُمُ الصَّائِمُونَ، وَأَكَلَ طَعَامَكُمُ الْأَبْرَارُ، وَصَلَّتْ عَلَيْكُمُ الْمَلَائِكَةُ',
        latin: 'Aftara ‘indakumus-sa’imun, wa akala ta‘amakumul-abrar, wa sallat ‘alaykumul-mala’ikah',
        en: 'May fasting people break their fast with you, the righteous eat your food, and the angels pray for you.',
        source: 'Abu Dawud 3854',
        when: 'After eating at someone’s home',
      },
      {
        id: 'qadr',
        title: 'Laylat al-Qadr',
        ar: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
        latin: 'Allahumma innaka ‘afuwwun tuhibbul-‘afwa fa‘fu ‘anni',
        en: 'O Allah, You are Pardoning and love to pardon, so pardon me.',
        source: 'Tirmidhi 3513',
        when: 'Every night of the last ten',
      },
      {
        id: 'fasting-insult',
        title: 'When someone provokes you',
        ar: 'إِنِّي صَائِمٌ، إِنِّي صَائِمٌ',
        latin: 'Inni sa’im, inni sa’im',
        en: 'I am fasting, I am fasting.',
        source: 'Bukhari 1894',
      },
    ],
  },
  {
    id: 'quranic',
    title: 'From the Quran',
    icon: 'book-open-page-variant',
    color: '#4EDEA3',
    duas: [
      { id: 'atina', title: 'Good in both worlds', ar: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', latin: 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina ‘adhaban-nar', en: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.', source: 'Al-Baqarah 2:201' },
      { id: 'tuzigh', title: 'Steadfast hearts', ar: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ', latin: 'Rabbana la tuzigh qulubana ba‘da idh hadaytana wa hab lana min ladunka rahmah, innaka antal-Wahhab', en: 'Our Lord, do not let our hearts deviate after You have guided us, and grant us mercy from Yourself. You are the Bestower.', source: 'Aal-i-Imran 3:8' },
      { id: 'zalamna', title: 'Repentance of Adam (as)', ar: 'رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ', latin: 'Rabbana dhalamna anfusana wa in lam taghfir lana wa tarhamna lanakunanna minal-khasirin', en: 'Our Lord, we have wronged ourselves. If You do not forgive us and have mercy on us, we will be among the losers.', source: 'Al-A‘raf 7:23' },
      { id: 'yunus', title: 'Dua of Yunus (as)', ar: 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ', latin: 'La ilaha illa anta subhanaka inni kuntu minadh-dhalimin', en: 'There is no god but You, glory be to You. I have been among the wrongdoers.', source: 'Al-Anbiya 21:87' },
      { id: 'ilm', title: 'Increase in knowledge', ar: 'رَّبِّ زِدْنِي عِلْمًا', latin: 'Rabbi zidni ‘ilma', en: 'My Lord, increase me in knowledge.', source: 'Ta-Ha 20:114' },
      { id: 'family', title: 'Comfort in family', ar: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا', latin: 'Rabbana hab lana min azwajina wa dhurriyyatina qurrata a‘yunin waj‘alna lil-muttaqina imama', en: 'Our Lord, grant us from our spouses and children comfort to our eyes, and make us leaders of the righteous.', source: 'Al-Furqan 25:74' },
      { id: 'parents', title: 'For parents', ar: 'رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا', latin: 'Rabbir-hamhuma kama rabbayani saghira', en: 'My Lord, have mercy on them as they raised me when I was small.', source: 'Al-Isra 17:24' },
      { id: 'salah', title: 'Establishing prayer', ar: 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ', latin: 'Rabbij-‘alni muqimas-salati wa min dhurriyyati, rabbana wa taqabbal du‘a’', en: 'My Lord, make me one who establishes prayer, and my descendants. Our Lord, accept my supplication.', source: 'Ibrahim 14:40' },
      { id: 'burden', title: 'Do not burden us', ar: 'رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا', latin: 'Rabbana la tu’akhidhna in nasina aw akhta’na', en: 'Our Lord, do not take us to task if we forget or make a mistake.', source: 'Al-Baqarah 2:286' },
    ],
  },
  {
    id: 'forgiveness',
    title: 'Forgiveness',
    icon: 'water-outline',
    color: '#B8C4FF',
    duas: [
      { id: 'sayyid', title: 'Sayyid al-Istighfar', ar: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ', latin: 'Allahumma anta rabbi la ilaha illa ant, khalaqtani wa ana ‘abduk, wa ana ‘ala ‘ahdika wa wa‘dika mastata‘t, a‘udhu bika min sharri ma sana‘t, abu’u laka bi ni‘matika ‘alayy, wa abu’u bi dhanbi faghfir li, fa innahu la yaghfirudh-dhunuba illa ant', en: 'O Allah, You are my Lord, there is no god but You. You created me and I am Your servant, and I keep Your covenant as best I can. I seek refuge in You from the evil I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.', source: 'Bukhari 6306', when: 'Morning and evening' },
      { id: 'astaghfir', title: 'Seeking forgiveness', ar: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ', latin: 'Astaghfirullahal-‘adhim alladhi la ilaha illa huwal-hayyul-qayyum wa atubu ilayh', en: 'I seek forgiveness from Allah the Mighty, there is no god but Him, the Living, the Sustainer, and I repent to Him.', source: 'Abu Dawud 1517' },
    ],
  },
  {
    id: 'heart',
    title: 'Heart & worries',
    icon: 'heart-pulse',
    color: '#F9A8D4',
    duas: [
      { id: 'hamm', title: 'Anxiety and grief', ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ', latin: 'Allahumma inni a‘udhu bika minal-hammi wal-hazan, wal-‘ajzi wal-kasal, wal-bukhli wal-jubn, wa dala‘id-dayni wa ghalabatir-rijal', en: 'O Allah, I seek refuge in You from worry and grief, weakness and laziness, miserliness and cowardice, the burden of debt and being overpowered by men.', source: 'Bukhari 6369' },
      { id: 'hasbuna', title: 'Allah is enough', ar: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', latin: 'Hasbunallahu wa ni‘mal-wakil', en: 'Allah is sufficient for us, and He is the best Disposer of affairs.', source: 'Aal-i-Imran 3:173' },
      { id: 'muqallib', title: 'Firm heart', ar: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَىٰ دِينِكَ', latin: 'Ya muqallibal-qulub, thabbit qalbi ‘ala dinik', en: 'O Turner of hearts, keep my heart firm on Your religion.', source: 'Tirmidhi 2140' },
    ],
  },
];

export const ALL_DUAS = DUA_CATEGORIES.flatMap((c) => c.duas.map((d) => ({ ...d, category: c.id })));
export const duaById = (id: string) => ALL_DUAS.find((d) => d.id === id);

/** A different dua on each day of Ramadan; the Qadr dua every night of the last ten. */
export const duaOfDay = (day: number) => (day >= 21 ? duaById('qadr')! : ALL_DUAS[(Math.max(1, day) - 1) % ALL_DUAS.length]);
