// Dhikr presets for the counter. Counts are kept per day in store/dhikr.ts.
export type DhikrPreset = { id: string; ar: string; latin: string; en: string; target: number; source: string; lastTen?: boolean };

export const DHIKR: DhikrPreset[] = [
  { id: 'subhanallah', ar: 'سُبْحَانَ اللَّهِ', latin: 'SubhanAllah', en: 'Glory be to Allah', target: 33, source: 'Muslim 597' },
  { id: 'alhamdulillah', ar: 'الْحَمْدُ لِلَّهِ', latin: 'Alhamdulillah', en: 'All praise is for Allah', target: 33, source: 'Muslim 597' },
  { id: 'allahuakbar', ar: 'اللَّهُ أَكْبَرُ', latin: 'Allahu Akbar', en: 'Allah is the Greatest', target: 34, source: 'Muslim 597' },
  { id: 'tahlil', ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ', latin: 'La ilaha illallah', en: 'There is no god but Allah', target: 100, source: 'Tirmidhi 3383' },
  { id: 'astaghfirullah', ar: 'أَسْتَغْفِرُ اللَّهَ', latin: 'Astaghfirullah', en: 'I seek Allah’s forgiveness', target: 100, source: 'Muslim 2702' },
  { id: 'salawat', ar: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ', latin: 'Allahumma salli ‘ala Muhammad', en: 'O Allah, send blessings on Muhammad', target: 100, source: 'Muslim 408' },
  { id: 'bihamdihi', ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', latin: 'SubhanAllahi wa bihamdihi', en: 'Glory and praise be to Allah', target: 100, source: 'Bukhari 6405' },
  { id: 'hawqala', ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', latin: 'La hawla wa la quwwata illa billah', en: 'No power or might except by Allah', target: 100, source: 'Bukhari 6384' },
  { id: 'rabbighfir', ar: 'رَّبِّ اغْفِرْ وَارْحَمْ وَأَنتَ خَيْرُ الرَّاحِمِينَ', latin: 'Rabbighfir warham…', en: 'My Lord, forgive and have mercy, and You are the best of those who show mercy', target: 33, source: 'Al-Mu’minun 23:118' },
  { id: 'tubalayya', ar: 'رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ', latin: 'Rabbighfir li wa tub ‘alayya…', en: 'My Lord, forgive me and accept my repentance; You are the Accepter of repentance, the Most Merciful', target: 100, source: 'Abu Dawud 1516' },
  { id: 'afw', ar: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي', latin: 'Allahumma innaka ‘afuwwun…', en: 'O Allah, You are Pardoning and love to pardon, so pardon me', target: 100, source: 'Tirmidhi 3513', lastTen: true },
];

export const dhikrById = (id: string) => DHIKR.find((d) => d.id === id) ?? DHIKR[0];
