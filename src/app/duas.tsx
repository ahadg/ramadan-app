// Duas by category, with Arabic, transliteration, meaning and source.
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { AppHeader, Card, Chip, Pill, Row, Screen, T } from '@/components/ui';
import { DUA_CATEGORIES } from '@/data/duas';
import { colors, space } from '@/theme/tokens';

export default function Duas() {
  const { cat } = useLocalSearchParams<{ cat?: string }>();
  const [active, setActive] = useState(cat ?? DUA_CATEGORIES[0].id);
  const [latin, setLatin] = useState(true);
  const c = DUA_CATEGORIES.find((x) => x.id === active) ?? DUA_CATEGORIES[0];
  return (
    <Screen>
      <AppHeader back subtitle="Duas" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.margin }} contentContainerStyle={{ gap: 8, paddingHorizontal: space.margin }}>
        {DUA_CATEGORIES.map((x) => (
          <Chip key={x.id} label={x.title} active={x.id === active} onPress={() => setActive(x.id)} />
        ))}
      </ScrollView>
      <Row style={{ justifyContent: 'flex-end' }}>
        <Chip label={latin ? 'Hide transliteration' : 'Show transliteration'} onPress={() => setLatin((v) => !v)} />
      </Row>
      {c.duas.map((d) => (
        <Card key={d.id} style={{ gap: 10 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="headlineSm" style={{ flex: 1 }}>{d.title}</T>
            <Pill label={d.source} tone="gold" />
          </Row>
          {d.when ? <T v="labelXs" color={c.color}>{d.when}</T> : null}
          <T v="arabic" color={colors.goldBright} style={{ textAlign: 'right', writingDirection: 'rtl' }}>{d.ar}</T>
          {latin ? <T v="quote" color={colors.textMuted}>{d.latin}</T> : null}
          <View style={{ height: 1, backgroundColor: colors.glassStroke }} />
          <T v="bodyMd">{d.en}</T>
        </Card>
      ))}
      <T v="bodySm" color={colors.textFaint}>Please check wording against a trusted source. References are to the standard hadith numbering.</T>
    </Screen>
  );
}
