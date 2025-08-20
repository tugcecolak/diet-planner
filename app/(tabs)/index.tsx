import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';

const todayKey = () => new Date().toISOString().slice(0, 10); // YYYY-MM-DD
const num = (v, d = 0) => {
  const n = parseFloat(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : d;
};

const calcTDEE = ({ gender = 'female', weight = 60, height = 165, age = 20, activity = 'light' }) => {
  const s = gender === 'male' ? 5 : -161;
  const bmr = 10 * weight + 6.25 * height - 5 * age + s;
  const factors = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very: 1.9 };
  return bmr * (factors[activity] || 1.375);
};
const targetFromTDEE = (tdee, goalType = 'lose') => {
  if (goalType === 'lose') return Math.max(1200, Math.round(tdee - 500));
  if (goalType === 'gain') return Math.round(tdee + 300);
  return Math.round(tdee);
};

const Button = ({ title, onPress, style }) => (
  <TouchableOpacity onPress={onPress} style={[styles.button, style]}>
    <Text style={styles.buttonText}>{title}</Text>
  </TouchableOpacity>
);
const Card = ({ children, style }) => <View style={[styles.card, style]}>{children}</View>;
const Field = ({ label, value, onChangeText, placeholder, keyboardType }) => (
  <View style={{ marginBottom: 12 }}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      keyboardType={keyboardType || 'default'}
      style={styles.input}
    />
  </View>
);

function Onboarding({ onDone }) {
  const [name, setName] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [goalWeight, setGoalWeight] = useState('');
  const [activity, setActivity] = useState('');
  const [goalType, setGoalType] = useState('');

  const tdee = useMemo(
    () => calcTDEE({ gender, weight: num(weight, 60), height: num(height, 165), age: num(age, 20), activity }),
    [gender, weight, height, age, activity]
  );
  const target = useMemo(() => targetFromTDEE(tdee, goalType), [tdee, goalType]);

  const complete = () => {
    if (!name.trim()) return;
    onDone({
      name: name.trim(),
      gender,
      age: num(age, 20),
      height: num(height, 165),
      weight: num(weight, 60),
      goalWeight: num(goalWeight, 55),
      activity,
      goalType,
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.title}>Diyet Asistanı</Text>
        <Text style={{ opacity: 0.7, marginBottom: 12 }}>Hedefini hesaplayalım.</Text>
        <Card>
          <Field label="İsmin" value={name} onChangeText={setName} placeholder="İsminizi Yazınız" />
          <Text style={styles.label}>Cinsiyet</Text>
          <View style={styles.row}>
            {['female', 'male'].map((g) => (
              <TouchableOpacity key={g} onPress={() => setGender(g)} style={[styles.toggle, gender === g && styles.toggleActive]}>
                <Text style={[styles.toggleText, gender === g && styles.toggleTextActive]}>{g === 'female' ? 'Kadın' : 'Erkek'}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.rowWrap}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Field label="Yaş" value={age} onChangeText={setAge} placeholder="Yaşınız" keyboardType="numeric" />
            </View>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Field label="Boy (cm)" value={height} onChangeText={setHeight} placeholder="Boyunuz" keyboardType="numeric" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Kilo (kg)" value={weight} onChangeText={setWeight} placeholder="Kilonuz" keyboardType="numeric" />
            </View>
          </View>
          <Field label="Hedef Kilo (kg)" value={goalWeight} onChangeText={setGoalWeight} placeholder="Hedefiniz" keyboardType="numeric" />
          <Text style={styles.label}>Aktivite</Text>
          <View style={styles.rowWrap}>
            {[
              { k: 'sedentary', t: 'Düşük' },
              { k: 'light', t: 'Hafif' },
              { k: 'moderate', t: 'Orta' },
              { k: 'active', t: 'Aktif' },
              { k: 'very', t: 'Çok Aktif' },
            ].map((x) => (
              <TouchableOpacity key={x.k} onPress={() => setActivity(x.k)} style={[styles.chip, activity === x.k && styles.chipActive]}>
                <Text style={[styles.chipText, activity === x.k && styles.chipTextActive]}>{x.t}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.label}>Hedef</Text>
          <View style={styles.row}>
            {[
              { k: 'lose', t: 'Kilo Ver' },
              { k: 'maintain', t: 'Kilonu Koru' },
              { k: 'gain', t: 'Kilo Al' },
            ].map((x) => (
              <TouchableOpacity key={x.k} onPress={() => setGoalType(x.k)} style={[styles.toggle, goalType === x.k && styles.toggleActive]}>
                <Text style={[styles.toggleText, goalType === x.k && styles.toggleTextActive]}>{x.t}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.sep} />
          <Text style={{ fontWeight: '700' }}>Günlük Hedef: {Math.round(target)} kcal</Text>
          <Button title="Başlayalım" onPress={complete} style={{ marginTop: 12 }} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function Tracker({ profile, dailyTarget, meals, setMeals }) {
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [showAdd, setShowAdd] = useState(false);
  const [mName, setMName] = useState('');
  const [mCal, setMCal] = useState('');
  const [mP, setMP] = useState('');
  const [mC, setMC] = useState('');
  const [mF, setMF] = useState('');

  const dayMeals = useMemo(() => meals.filter((m) => m.date === selectedDate), [meals, selectedDate]);
  const totals = useMemo(() => {
    const t = dayMeals.reduce(
      (acc, m) => {
        acc.cal += num(m.calories);
        acc.p += num(m.protein);
        acc.c += num(m.carbs);
        acc.f += num(m.fat);
        return acc;
      },
      { cal: 0, p: 0, c: 0, f: 0 }
    );
    return t;
  }, [dayMeals]);
  const remaining = Math.max(0, Math.round(dailyTarget - totals.cal));

  const shiftDate = (d) => {
    const dt = new Date(selectedDate);
    dt.setDate(dt.getDate() + d);
    setSelectedDate(dt.toISOString().slice(0, 10));
  };

  const addMeal = () => {
    if (!mName.trim() || !mCal) return;
    const meal = {
      id: Date.now().toString(),
      date: selectedDate,
      name: mName.trim(),
      calories: num(mCal),
      protein: num(mP),
      carbs: num(mC),
      fat: num(mF),
    };
    setMeals((prev) => [...prev, meal]);
    setMName(''); setMCal(''); setMP(''); setMC(''); setMF('');
    setShowAdd(false);
  };
  const delMeal = (id) => setMeals((prev) => prev.filter((m) => m.id !== id));

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.title}>Merhaba {profile.name}</Text>
        <Card>
          <Text style={styles.sectionTitle}>Günlük Özet • {selectedDate}</Text>
          <Row label="Hedef" value={`${Math.round(dailyTarget)} kcal`} />
          <Row label="Alınan" value={`${Math.round(totals.cal)} kcal`} />
          <Row label="Kalan" value={`${remaining} kcal`} bold />
          <View style={styles.progressOuter}>
            <View style={[styles.progressInner, { width: `${Math.min(100, (totals.cal / Math.max(1, dailyTarget)) * 100)}%`, backgroundColor: totals.cal > dailyTarget ? '#ff6b6b' : '#4caf50' }]} />
          </View>
        </Card>

        <View style={styles.rowBetween}>
          <Button title="← Önceki" onPress={() => shiftDate(-1)} />
          <Button title="Bugün" onPress={() => setSelectedDate(todayKey())} />
          <Button title="Sonraki →" onPress={() => shiftDate(1)} />
        </View>

        <View style={{ marginTop: 12 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}></Text>
            <Button title={showAdd ? 'Kapat' : 'Ekle'} onPress={() => setShowAdd((v) => !v)} />
          </View>

          {showAdd && (
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
              <Card>
                <Field label="Ad (örn. Tavuk Salata)" value={mName} onChangeText={setMName} />
                <View style={styles.rowWrap}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Field label="Kalori" value={mCal} onChangeText={setMCal} keyboardType="numeric" />
                  </View>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Field label="Protein (g)" value={mP} onChangeText={setMP} keyboardType="numeric" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Field label="Karbonhidrat (g)" value={mC} onChangeText={setMC} keyboardType="numeric" />
                  </View>
                </View>
                <Field label="Yağ (g)" value={mF} onChangeText={setMF} keyboardType="numeric" />
                <Button title="Ekle" onPress={addMeal} />
              </Card>
            </KeyboardAvoidingView>
          )}

          {dayMeals.length === 0 ? (
            <Card><Text style={{ opacity: 0.7 }}>Bugüne öğün eklenmedi. Hadi ekleyelim!</Text></Card>
          ) : (
            dayMeals.map((item) => (
              <Card key={item.id} style={{ marginBottom: 10 }}>
                <View style={styles.rowBetween}>
                  <Text style={styles.mealName}>{item.name}</Text>
                  <Text style={styles.kcal}>{Math.round(item.calories)} kcal</Text>
                </View>
                <Text style={{ opacity: 0.6 }}>P {item.protein || 0}g • K {item.carbs || 0}g • Y {item.fat || 0}g</Text>
                <Button title="Sil" onPress={() => delMeal(item.id)} style={{ marginTop: 8 }} />
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Recipes() {
  const data = [
    { id: 'r1', title: 'Yulaflı Yoğurt Kasesi', kcal: 320, steps: ['Yoğurt + Yulaf + Bal', 'Üzerine Blueberry'] },
    { id: 'r2', title: 'Izgara Tavuk & Bulgur', kcal: 520, steps: ['Tavuk ızgara', 'Bulgur pilavı', 'Salata'] },
    { id: 'r3', title: 'Sebzeli Omlet', kcal: 280, steps: ['2 yumurta', 'Sebzelerle pişir'] },
    { id: 'r4', title: 'Mercimek Çorbası', kcal: 240, steps: ['Mercimekleri haşla', 'Blenderdan Geçir'] },
  ];
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.title}>ÖnerdiğimizYemek Tariflerimiz</Text>
        {data.map((r) => (
          <Card key={r.id} style={{ marginBottom: 10 }}>
            <Text style={styles.mealName}>{r.title}</Text>
            <Text style={{ opacity: 0.7 }}>{r.kcal} kcal</Text>
            <Text style={styles.label}>Adımlar</Text>
            {r.steps.map((s, i) => (
              <Text key={i}>• {s}</Text>
            ))}
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function Profile({ profile, setProfile }) {
  const [local, setLocal] = useState(profile);
  const tdee = useMemo(() => calcTDEE(local), [local]);
  const target = useMemo(() => targetFromTDEE(tdee, local.goalType), [tdee, local.goalType]);

  const save = () => setProfile({
    ...local,
    age: num(local.age),
    height: num(local.height),
    weight: num(local.weight),
    goalWeight: num(local.goalWeight),
  });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.title}>Profil & Hedefler</Text>
        <Card>
          <Field label="İsim" value={local.name} onChangeText={(v) => setLocal({ ...local, name: v })} />
          <Text style={styles.label}>Cinsiyet</Text>
          <View style={styles.row}>
            {['female', 'male'].map((g) => (
              <TouchableOpacity key={g} onPress={() => setLocal({ ...local, gender: g })} style={[styles.toggle, local.gender === g && styles.toggleActive]}>
                <Text style={[styles.toggleText, local.gender === g && styles.toggleTextActive]}>{g === 'female' ? 'Kadın' : 'Erkek'}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.rowWrap}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Field label="Yaş" value={String(local.age)} onChangeText={(v) => setLocal({ ...local, age: v })} keyboardType="numeric" />
            </View>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Field label="Boy (cm)" value={String(local.height)} onChangeText={(v) => setLocal({ ...local, height: v })} keyboardType="numeric" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Kilo (kg)" value={String(local.weight)} onChangeText={(v) => setLocal({ ...local, weight: v })} keyboardType="numeric" />
            </View>
          </View>
          <Field label="Hedef Kilo (kg)" value={String(local.goalWeight)} onChangeText={(v) => setLocal({ ...local, goalWeight: v })} keyboardType="numeric" />
          <Text style={styles.label}>Aktivite</Text>
          <View style={styles.rowWrap}>
            {['az aktif', 'orta aktif', 'çok aktif'].map((k) => (
              <TouchableOpacity key={k} onPress={() => setLocal({ ...local, activity: k })} style={[styles.chip, local.activity === k && styles.chipActive]}>
                <Text style={[styles.chipText, local.activity === k && styles.chipTextActive]}>{k}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.label}>Hedef</Text>
          <View style={styles.row}>
            {['Kilo Ver', 'Kilonu Koru', 'Kilo Al'].map((k) => (
              <TouchableOpacity key={k} onPress={() => setLocal({ ...local, goalType: k })} style={[styles.toggle, local.goalType === k && styles.toggleActive]}>
                <Text style={[styles.toggleText, local.goalType === k && styles.toggleTextActive]}>{k}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.sep} />
          <Text>Hedef Kalori: {Math.round(target)} kcal</Text>
          <Button title="Kaydet" onPress={save} style={{ marginTop: 8 }} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const Row = ({ label, value, bold }) => (
  <View style={styles.rowBetween}>
    <Text style={[{ fontSize: 16 }, bold && { fontWeight: '800' }]}>{label}</Text>
    <Text style={[styles.kcal, bold && { fontWeight: '800' }]}>{value}</Text>
  </View>
);

export default function App() {
  const [profile, setProfile] = useState(null);
  const [meals, setMeals] = useState([]);
  const [tab, setTab] = useState('Tracker'); // 'Tracker' | 'Recipes' | 'Profile'

  if (!profile) return <Onboarding onDone={setProfile} />;

  const tdee = calcTDEE(profile);
  const dailyTarget = targetFromTDEE(tdee, profile.goalType);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fafafa' }}>
      <View style={{ flex: 1 }}>
        {tab === 'Tracker' && (
          <Tracker profile={profile} dailyTarget={dailyTarget} meals={meals} setMeals={setMeals} />
        )}
        {tab === 'Recipes' && <Recipes />}
        {tab === 'Profile' && <Profile profile={profile} setProfile={setProfile} />}
      </View>
      <View style={styles.tabBar}>
        {['Tracker', 'Recipes', 'Profile'].map((t) => (
          <TouchableOpacity key={t} onPress={() => setTab(t)} style={[styles.tabBtn, tab === t && styles.tabActive]}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'Tracker' ? 'Kalori Takibi' : t === 'Recipes' ? 'Yemekler' : 'Profil'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  label: { fontSize: 12, letterSpacing: 0.3, opacity: 0.7, marginBottom: 6, marginTop: 10 },
  input: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e5e5e5', padding: 12 },
  button: { backgroundColor: '#111', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, alignSelf: 'flex-start' },
  buttonText: { color: '#fff', fontWeight: '700' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#eee', marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 4 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  toggle: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: '#ddd', marginRight: 8 },
  toggleActive: { backgroundColor: '#111', borderColor: '#111' },
  toggleText: { color: '#111' },
  toggleTextActive: { color: '#fff', fontWeight: '700' },
  chip: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, borderWidth: 1, borderColor: '#ddd', marginRight: 8, marginBottom: 8 },
  chipActive: { backgroundColor: '#111', borderColor: '#111' },
  chipText: { color: '#111', fontSize: 12 },
  chipTextActive: { color: '#fff', fontSize: 12, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 6 },
  mealName: { fontSize: 16, fontWeight: '700' },
  kcal: { fontSize: 16, fontWeight: '700' },
  progressOuter: { height: 10, backgroundColor: '#eee', borderRadius: 999, marginTop: 8 },
  progressInner: { height: 10, borderRadius: 999 },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, borderColor: '#eee', backgroundColor: '#fff' },
  tabBtn: { flex: 1, padding: 12, alignItems: 'center' },
  tabActive: { backgroundColor: '#f3f3f3' },
  tabText: { color: '#444', fontWeight: '600' },
  tabTextActive: { color: '#111', fontWeight: '800' },
  sep: { height: 1, backgroundColor: '#eee', marginVertical: 8 },
});
