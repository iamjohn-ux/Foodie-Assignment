import React, { useEffect, useState } from 'react';
import { BackHandler, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { CATEGORIES, SEED } from './data';

const C = { bg: '#F3F7F2', card: '#FFFFFF', ink: '#173B2F', soft: '#5C7268', leaf: '#1F7A4D', chili: '#D7263D', line: '#D5E2D8' };
const BAR = ['All', 'My Food', 'Favorites', ...CATEGORIES];
const KEY = 'foodie-v1';
const EMPTY = { name: '', image: null, ingredients: '', steps: '', time: '', servings: '', calories: '', difficulty: 'Easy', category: 'Dinner' };

const Button = ({ label, onPress, color = C.leaf }) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={[s.button, { backgroundColor: color }]}>
    <Text style={s.buttonText}>{label}</Text>
  </Pressable>
);

const Picture = ({ recipe, style }) => recipe.image
  ? <Image source={{ uri: recipe.image }} style={style} />
  : <View style={[style, s.placeholder]}><Text style={{ fontSize: 44 }}>{recipe.emoji || '🍽️'}</Text></View>;

const Chips = ({ items, value, onChange }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={s.chips}>
    {items.map(item => (
      <Pressable key={item} onPress={() => onChange(item)} style={[s.chip, value === item && s.chipOn]}>
        <Text style={[s.chipText, value === item && { color: '#fff' }]}>{item}</Text>
      </Pressable>
    ))}
  </ScrollView>
);

const Field = ({ label, multiline, ...props }) => (
  <View style={{ marginBottom: 14 }}>
    <Text style={s.label}>{label}</Text>
    <TextInput {...props} multiline={multiline} placeholderTextColor={C.soft}
      style={[s.input, multiline && { minHeight: 100, textAlignVertical: 'top' }]} />
  </View>
);

function Form({ initial, onSave }) {
  const [f, setF] = useState(initial
    ? { ...initial, ingredients: initial.ingredients.join('\n'), steps: initial.steps.join('\n') }
    : EMPTY);
  const [error, setError] = useState('');
  const set = key => value => setF(old => ({ ...old, [key]: value }));
  const lines = text => text.split('\n').map(x => x.trim()).filter(Boolean);

  const pick = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.4 });
      if (!res.canceled) set('image')(res.assets[0].uri);
    } catch (e) { setError('Could not open your photos. Check the app’s photo permission.'); }
  };

  const save = () => {
    const ingredients = lines(f.ingredients), steps = lines(f.steps);
    if (!f.name.trim() || !ingredients.length || !steps.length)
      return setError('Add a recipe name, at least one ingredient and at least one step.');
    onSave({ ...f, name: f.name.trim(), ingredients, steps, id: f.id || 'u' + Date.now() });
  };

  return (
    <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
      <Text style={s.title}>{initial ? 'Edit recipe' : 'Add new recipe'}</Text>
      <Field label="Recipe name" value={f.name} onChangeText={set('name')} />
      {f.image && <Picture recipe={f} style={s.hero} />}
      <Button label={f.image ? 'Change image' : 'Upload image'} onPress={pick} color={C.ink} />
      <Field label="Ingredients (one per line)" value={f.ingredients} onChangeText={set('ingredients')} multiline />
      <Field label="Step-by-step instructions (one per line)" value={f.steps} onChangeText={set('steps')} multiline />
      <Field label="Preparation time" placeholder="30 min" value={f.time} onChangeText={set('time')} />
      <Field label="Servings" placeholder="4" value={f.servings} onChangeText={set('servings')} keyboardType="numeric" />
      <Field label="Calories per serving" placeholder="300 kcal" value={f.calories} onChangeText={set('calories')} />
      <Text style={s.label}>Difficulty</Text>
      <Chips items={['Easy', 'Medium', 'Hard']} value={f.difficulty} onChange={set('difficulty')} />
      <Text style={s.label}>Category</Text>
      <Chips items={CATEGORIES} value={f.category} onChange={set('category')} />
      {!!error && <Text style={s.error}>{error}</Text>}
      <Button label="Save Recipe" onPress={save} />
    </ScrollView>
  );
}

function Foodie() {
  const [mine, setMine] = useState([]);
  const [favs, setFavs] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [category, setCategory] = useState('All');
  const [stack, setStack] = useState([]);
  const [confirmId, setConfirmId] = useState(null);
  const screen = stack[stack.length - 1];
  const go = next => { setConfirmId(null); setStack(old => [...old, next]); };
  const back = () => { setConfirmId(null); setStack(old => old.slice(0, -1)); };

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(raw => { if (raw) { const d = JSON.parse(raw); setMine(d.mine || []); setFavs(d.favs || []); } })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify({ mine, favs })).catch(() => {});
  }, [mine, favs, loaded]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!stack.length) return false;
      back();
      return true;
    });
    return () => sub.remove();
  }, [stack]);

  const all = [...mine, ...SEED];
  const list = category === 'All' ? all
    : category === 'My Food' ? mine
    : category === 'Favorites' ? all.filter(r => favs.includes(r.id))
    : all.filter(r => r.category === category);
  const toggle = id => setFavs(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);

  const save = recipe => {
    const editing = mine.some(r => r.id === recipe.id);
    setMine(old => editing ? old.map(r => r.id === recipe.id ? recipe : r) : [recipe, ...old]);
    if (!editing) setCategory('My Food');
    back();
  };
  const remove = id => {
    if (confirmId !== id) return setConfirmId(id);
    setMine(old => old.filter(r => r.id !== id));
    setFavs(old => old.filter(x => x !== id));
    setConfirmId(null);
  };

  const Heart = ({ id }) => (
    <Pressable onPress={() => toggle(id)} hitSlop={10} accessibilityLabel="Favorite">
      <Text style={[s.heart, favs.includes(id) && { color: C.chili }]}>{favs.includes(id) ? '♥' : '♡'}</Text>
    </Pressable>
  );

  let body;
  if (screen?.name === 'form') {
    body = <Form initial={mine.find(r => r.id === screen.id)} onSave={save} />;
  } else if (screen?.name === 'detail') {
    const r = all.find(x => x.id === screen.id);
    body = r && (
      <ScrollView contentContainerStyle={s.page}>
        <Picture recipe={r} style={s.hero} />
        <View style={s.row}><Text style={[s.title, { flex: 1 }]}>{r.name}</Text><Heart id={r.id} /></View>
        {[['Preparation time', r.time], ['Servings', r.servings], ['Calories', r.calories], ['Difficulty', r.difficulty]].map(([k, v]) => (
          <View key={k} style={s.fact}><Text style={s.meta}>{k}</Text><Text style={s.text}>{v || 'Not given'}</Text></View>
        ))}
        <Text style={s.heading}>Ingredients</Text>
        {r.ingredients.map((x, i) => <Text key={i} style={s.text}>•  {x}</Text>)}
        <Text style={s.heading}>Instructions</Text>
        {r.steps.map((x, i) => <Text key={i} style={s.text}>{i + 1}.  {x}</Text>)}
      </ScrollView>
    );
  } else {
    body = (
      <>
        <Text style={[s.title, { paddingHorizontal: 16 }]}>Foodie</Text>
        <View><Chips items={BAR} value={category} onChange={c => { setCategory(c); setConfirmId(null); }} /></View>
        <ScrollView key={category} contentContainerStyle={s.page}>
          <Text style={s.heading}>{category === 'My Food' ? 'My Recipes' : category === 'All' ? 'All recipes' : category}</Text>
          {category === 'My Food' && <Button label="Add New Recipe" onPress={() => go({ name: 'form' })} />}
          {!list.length && <Text style={s.text}>{category === 'Favorites' ? 'Tap a heart on any recipe to save it here.' : 'No recipes yet. Add your first one.'}</Text>}
          {list.map(r => (
            <View key={r.id} style={s.card}>
              <Pressable onPress={() => go({ name: 'detail', id: r.id })}>
                <Picture recipe={r} style={s.thumb} />
              </Pressable>
              <View style={[s.row, { padding: 12 }]}>
                <Pressable style={{ flex: 1 }} onPress={() => go({ name: 'detail', id: r.id })}>
                  <Text style={s.name}>{r.name}</Text>
                  <Text style={s.meta}>{[r.category, r.time, r.difficulty].filter(Boolean).join(', ')}</Text>
                </Pressable>
                <Heart id={r.id} />
              </View>
              {category === 'My Food' && (
                <View style={[s.row, { paddingHorizontal: 12, gap: 10 }]}>
                  <View style={{ flex: 1 }}><Button label="Edit" color={C.ink} onPress={() => go({ name: 'form', id: r.id })} /></View>
                  <View style={{ flex: 1 }}><Button label={confirmId === r.id ? 'Tap to confirm' : 'Delete'} color={C.chili} onPress={() => remove(r.id)} /></View>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      </>
    );
  }

  return (
    <SafeAreaView style={s.app}>
      {!!screen && (
        <Pressable accessibilityRole="button" onPress={back} style={s.back}>
          <Text style={s.backText}>‹ Back</Text>
        </Pressable>
      )}
      {body}
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Foodie /></SafeAreaProvider>;
}

const s = StyleSheet.create({
  app: { flex: 1, backgroundColor: C.bg },
  page: { padding: 16, paddingBottom: 48 },
  title: { fontSize: 32, fontWeight: '800', color: C.ink, marginBottom: 8 },
  heading: { fontSize: 20, fontWeight: '700', color: C.ink, marginTop: 12, marginBottom: 10 },
  name: { fontSize: 18, fontWeight: '700', color: C.ink },
  text: { fontSize: 16, lineHeight: 26, color: C.ink },
  meta: { fontSize: 14, color: C.soft },
  label: { fontSize: 14, fontWeight: '600', color: C.ink, marginBottom: 6 },
  input: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 12, fontSize: 16, color: C.ink },
  chips: { paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  chipOn: { backgroundColor: C.leaf, borderColor: C.leaf },
  chipText: { color: C.ink, fontWeight: '600' },
  card: { backgroundColor: C.card, borderRadius: 14, overflow: 'hidden', marginBottom: 14, borderWidth: 1, borderColor: C.line },
  thumb: { width: '100%', height: 130 },
  hero: { width: '100%', height: 210, borderRadius: 14, marginBottom: 14 },
  placeholder: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#DCEBDD' },
  row: { flexDirection: 'row', alignItems: 'center' },
  heart: { fontSize: 32, color: C.soft, paddingLeft: 12 },
  fact: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, borderBottomWidth: 1, borderColor: C.line },
  button: { padding: 13, borderRadius: 8, alignItems: 'center', marginBottom: 14 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  back: { paddingHorizontal: 16, paddingVertical: 10, alignSelf: 'flex-start' },
  backText: { color: C.leaf, fontSize: 18, fontWeight: '700' },
  error: { color: C.chili, marginBottom: 12 },
});
