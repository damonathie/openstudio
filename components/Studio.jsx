'use client';

import { Component } from 'react';
import { SRC, CAMS, RATIO, ON, TOOLS, MOODS, moodOf, VOICES, FOLEY, NOTES, LANE, wave, IDEAS, PATHS, screenOf } from '@/lib/data';
import { loadWork, saveWork } from '@/lib/storage';
import Header from './Header';
import StudioScreen from './screens/StudioScreen';
import ImageScreen from './screens/ImageScreen';
import AudioScreen from './screens/AudioScreen';
import HomeScreen from './screens/HomeScreen';
import LibraryScreen from './screens/LibraryScreen';

// Ce qui est retrouvé au rechargement. Le reste (écran, lecture, messages, tâches en cours) repart de zéro.
const KEPT =
  'prompt src custom cam ratio dur exportRatio source keep refId cast quality sound change mood end startText view ' +
  'imgType imgPrompt imgRefs imgRatio imgCount imgSel imgBoard images ' +
  'script voice rate lang lip foleyKind preset audioClip sounds tape clipId track clips';
const KEYS = KEPT.split(' ');
const pickKept = (s) => Object.fromEntries(KEYS.map((k) => [k, s[k]]));

// « Aujourd'hui », « Hier » ou la date. Les plans de démonstration, sans date réelle, gardent leur texte.
function madeOn(c) {
  if (!c.at) return c.created;
  const day = (t) => new Date(t).toDateString(),
    now = new Date(),
    at = new Date(c.at);
  if (day(at) === day(now)) return "Aujourd'hui";
  if (day(at) === day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return 'Hier';
  const year = at.getFullYear() === now.getFullYear() ? undefined : 'numeric';
  return at.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year });
}

// État et actions d'OpenStudio. renderVals() prépare tout ce que les écrans affichent.
export default class Studio extends Component {
  state = {
    screen: this.props.path === PATHS.generating ? 'create' : screenOf(this.props.path),
    prompt: "Deux pêcheurs ramènent leur pirogue vers la plage au coucher du soleil. L'eau scintille, lumière chaude et rasante.",
    src: SRC.pirogue,
    custom: null,
    cam: 'avant',
    ratio: '16:9',
    dur: 5,
    progress: 0,
    playing: false,
    err: false,
    toast: '',
    filter: 'Tous',
    exportRatio: '16:9',
    source: null,
    keep: 'motion',
    refId: 2,
    refUrl: '',
    cast: [SRC.flacon],
    quality: '1080p',
    sound: true,
    tool: null,
    toolValue: null,
    change: '',
    theme: 'Tous',
    job: null,
    mood: 'nature',
    picking: null,
    end: '',
    startText: '',
    view: 'grid',
    imgType: 'Scène',
    imgPrompt: '',
    imgRefs: [],
    imgRatio: '16:9',
    imgCount: 4,
    imgErr: false,
    imgPct: 100,
    imgSel: 1,
    imgBoard: [1, 2, 3, 4],
    images: [
      { id: 1, src: SRC.corniche, mood: 'nature', ratio: '16:9', alt: 'Voiture sur la corniche' },
      { id: 2, src: SRC.corniche, mood: 'doree', ratio: '16:9', alt: 'Voiture sur la corniche, tons chauds' },
      { id: 3, src: SRC.corniche, mood: 'harmattan', ratio: '16:9', alt: 'Voiture sur la corniche, brume claire' },
      { id: 4, src: SRC.corniche, mood: 'encre', ratio: '16:9', alt: 'Voiture sur la corniche, noir et blanc' },
      { id: 5, src: SRC.personnage, mood: 'nature', ratio: '16:9', alt: 'Fiche personnage, femme au boubou bleu' },
      { id: 6, src: SRC.flacon, mood: 'nature', ratio: '1:1', alt: 'Flacon ambré' },
      { id: 7, src: SRC.marche, mood: 'nature', ratio: '16:9', alt: 'Marché de nuit' },
      { id: 8, src: SRC.baobab, mood: 'nature', ratio: '9:16', alt: 'Baobab' }
    ],
    audioMode: 'read',
    script: '',
    voice: 'awa',
    rate: 1,
    lang: 'Anglais',
    lip: true,
    foleyKind: 'Bruitage',
    preset: 'vagues',
    audioClip: 1,
    audioErr: false,
    audioBusy: false,
    soundFilter: 'Tous',
    playId: null,
    tapeSel: null,
    sounds: [
      { id: 1, kind: 'Voix', title: 'Awa', text: "Chaque soir, la mer ramène ceux qui savent l'écouter.", voice: 'awa', rate: 1, dur: 5 },
      { id: 2, kind: 'Bruitage', title: 'Vagues', text: 'Pour Retour de pêche', preset: 'vagues', dur: 10 },
      { id: 3, kind: 'Musique', title: 'Thème calme', text: 'Pour tout le montage', preset: 'calme', dur: 20 },
      {
        id: 4,
        kind: 'Voix',
        title: 'Cheikh',
        text: 'Au marché, la nuit a toujours une histoire à vendre.',
        voice: 'cheikh',
        rate: 0.8,
        dur: 6
      }
    ],
    tape: [
      { sid: 1, at: 0 },
      { sid: 4, at: 11 },
      { sid: 2, at: 0 },
      { sid: 3, at: 0 }
    ],
    clipId: 1,
    sel: 0,
    track: [1, 6, 3],
    clips: [
      {
        id: 1,
        title: 'Retour de pêche',
        created: 'Hier',
        prompt: "Deux pêcheurs ramènent leur pirogue vers la plage au coucher du soleil. L'eau scintille.",
        src: SRC.pirogue,
        cam: 'avant',
        ratio: '16:9',
        dur: 5
      },
      {
        id: 2,
        title: 'Marche dans les dunes',
        created: '22 décembre',
        prompt: "Une silhouette avance sur la crête d'une dune, son écharpe bleue flotte dans le vent.",
        src: SRC.dunes,
        cam: 'lateral',
        ratio: '16:9',
        dur: 10
      },
      {
        id: 3,
        title: 'Marché de nuit',
        created: '21 décembre',
        fav: true,
        prompt: 'Une femme traverse un marché éclairé par des guirlandes, les étals débordent de fruits.',
        src: SRC.marche,
        cam: 'orbite',
        ratio: '16:9',
        dur: 10
      },
      {
        id: 4,
        title: 'Sous le baobab',
        created: '18 décembre',
        prompt: "Le feuillage d'un baobab géant bouge doucement dans la lumière du matin.",
        src: SRC.baobab,
        cam: 'grue',
        ratio: '9:16',
        dur: 5
      },
      {
        id: 5,
        title: 'Flacon ambré',
        created: '15 décembre',
        fav: true,
        prompt: 'Un flacon de parfum posé parmi des pétales, un reflet glisse sur le verre.',
        src: SRC.flacon,
        cam: 'orbite',
        ratio: '1:1',
        dur: 5
      },
      {
        id: 6,
        title: 'Corniche la nuit',
        created: '12 décembre',
        prompt: "Une voiture rouge longe l'océan, phares allumés, sous la pleine lune.",
        src: SRC.corniche,
        cam: 'lateral',
        ratio: '16:9',
        dur: 5
      }
    ]
  };
  demo = pickKept(this.state);
  componentDidMount() {
    if (PATHS[this.state.screen] !== this.props.path) this.props.navigate(PATHS[this.state.screen], true);
    try {
      const mode = localStorage.getItem('openstudio-theme');
      if (mode) this.setState({ mode });
    } catch {
      /* stockage indisponible */
    }
    this.files = this.files || {};
    this.urls = this.urls || {};
    window.addEventListener('beforeunload', this.flush);
    window.addEventListener('pagehide', this.flush);
    document.addEventListener('visibilitychange', this.flush);
    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel('openstudio');
      this.channel.onmessage = () => this.restore();
    }
    this.restore();
  }
  // Reprend le travail enregistré, à l'ouverture ou quand un autre onglet vient de le modifier.
  async restore() {
    try {
      const { data, videos } = await loadWork();
      const kept = {};
      if (data) {
        KEYS.filter((k) => data[k] !== undefined).forEach((k) => (kept[k] = data[k]));
        this.files = { ...this.files, ...videos };
        kept.clips = (kept.clips || this.state.clips).map((c) => {
          if (!c.videoKey || !videos[c.videoKey]) return c;
          this.urls[c.videoKey] = this.urls[c.videoKey] || URL.createObjectURL(videos[c.videoKey]);
          return { ...c, video: this.urls[c.videoKey] };
        });
      }
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
      this.saved = { ...pickKept(this.state), ...kept };
      this.setState(kept);
    } catch {
      /* stockage indisponible : l'application fonctionne sans enregistrer */
    }
  }
  // Page fermée ou mise en arrière-plan : on n'attend pas la fin du délai.
  flush = (e) => {
    if (this.saveTimer && (e.type !== 'visibilitychange' || document.visibilityState === 'hidden')) this.save();
  };
  async save() {
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    this.savedAt = Date.now();
    this.saved = pickKept(this.state);
    const clips = this.saved.clips.map((c) => {
      const copy = { ...c };
      delete copy.video;
      return copy;
    });
    const files = {};
    clips.forEach((c) => {
      if (c.videoKey && this.files[c.videoKey]) files[c.videoKey] = this.files[c.videoKey];
    });
    try {
      await saveWork({ ...this.saved, clips }, files);
      this.full = false;
      if (this.channel) this.channel.postMessage('modifié');
    } catch (e) {
      if (this.full) return;
      this.full = true;
      this.say(
        e && e.name === 'QuotaExceededError'
          ? "Le navigateur n'a plus de place : tes derniers ajouts ne seront pas gardés"
          : "L'enregistrement a échoué : garde cette page ouverte"
      );
    }
  }
  // Efface le travail et remet les exemples de départ. Les tâches en cours sont abandonnées ; le thème est gardé.
  resetDemo() {
    this.stopSound();
    clearInterval(this.timer);
    clearInterval(this.imgTimer);
    clearTimeout(this.audioTimer);
    this.timer = this.imgTimer = null;
    Object.values(this.urls).forEach((u) => URL.revokeObjectURL(u));
    if (this.state.refUrl) URL.revokeObjectURL(this.state.refUrl);
    this.files = {};
    this.urls = {};
    this.setState({
      ...this.demo,
      ...{ job: null, progress: 0, imgPct: 100, audioBusy: false, playing: false, playId: null, refUrl: '', picking: null },
      ...{ tool: null, toolValue: null, sel: 0, tapeSel: null, filter: 'Tous', soundFilter: 'Tous', theme: 'Tous' },
      ...{ err: false, imgErr: false, audioErr: false }
    });
    this.say('Les exemples de départ sont de retour');
  }
  // L'adresse et l'écran affiché restent synchronisés dans les deux sens.
  componentDidUpdate(prevProps, prevState) {
    if (this.saved && KEYS.some((k) => this.state[k] !== this.saved[k])) {
      // Une action isolée est enregistrée aussitôt ; des changements rapprochés (la frappe) sont regroupés.
      if (Date.now() - (this.savedAt || 0) > 400) this.save();
      else if (!this.saveTimer) this.saveTimer = setTimeout(() => this.save(), 400);
    }
    const { path, navigate } = this.props;
    if (prevProps.path !== path) {
      const asked = screenOf(path),
        screen = asked === 'generating' && !this.timer ? 'create' : asked;
      if (screen !== this.state.screen) this.go(screen);
      if (screen !== asked) navigate(PATHS[screen], true);
    } else if (prevState.screen !== this.state.screen && PATHS[this.state.screen] !== path) {
      navigate(PATHS[this.state.screen], prevState.screen === 'generating');
    }
  }
  componentWillUnmount() {
    if (this.saveTimer) this.save();
    window.removeEventListener('beforeunload', this.flush);
    window.removeEventListener('pagehide', this.flush);
    document.removeEventListener('visibilitychange', this.flush);
    if (this.channel) this.channel.close();
    this.channel = null;
    this.stopSound();
    clearInterval(this.imgTimer);
    clearTimeout(this.audioTimer);
    clearInterval(this.timer);
    clearTimeout(this.toastTimer);
  }
  say(t) {
    clearTimeout(this.toastTimer);
    this.setState({ toast: t });
    this.toastTimer = setTimeout(() => this.setState({ toast: '' }), 3500);
  }
  go(screen) {
    this.stopSound();
    this.setState({ playId: null, screen, playing: false, picking: false });
  }
  open(id) {
    this.setState({ clipId: id, screen: 'result', tool: 'none', playing: true });
  }
  add(id) {
    this.setState({ track: this.state.track.concat(id) });
    this.say('Plan ajouté au montage');
  }
  stopSound() {
    clearTimeout(this.soundEnd);
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    if (this.audio) {
      this.audio.close();
      this.audio = null;
    }
  }
  playSound(snd) {
    const again = this.state.playId === snd.id;
    this.stopSound();
    this.setState({ playId: null });
    if (again) return;
    const done = () => {
      if (this.state.playId === snd.id) {
        this.stopSound();
        this.setState({ playId: null });
      }
    };
    if (snd.kind === 'Voix') {
      if (snd.dub || typeof speechSynthesis === 'undefined') return this.say('Prototype : cette voix attend le moteur audio');
      const v = VOICES.find((x) => x[0] === snd.voice),
        u = new SpeechSynthesisUtterance(snd.text);
      u.lang = 'fr-FR';
      u.pitch = v[3];
      u.rate = snd.rate;
      u.onend = done;
      u.onerror = done;
      const fr = speechSynthesis.getVoices().filter((x) => /^fr/i.test(x.lang));
      if (fr.length) u.voice = fr[VOICES.indexOf(v) % fr.length];
      this.setState({ playId: snd.id });
      this.utter = u;
      speechSynthesis.speak(u);
      this.soundEnd = setTimeout(done, (snd.dur + 8) * 1000);
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return this.say('Ce navigateur ne lit pas les sons');
    const ac = (this.audio = new AC()),
      t0 = ac.currentTime + 0.05,
      end = t0 + snd.dur,
      out = ac.createGain();
    out.gain.setValueAtTime(0.0001, t0);
    out.gain.exponentialRampToValueAtTime(0.5, t0 + 0.4);
    out.gain.setValueAtTime(0.5, end - 0.6);
    out.gain.exponentialRampToValueAtTime(0.0001, end);
    out.connect(ac.destination);
    if (snd.kind === 'Musique') {
      const [step, type, notes] = NOTES[snd.preset];
      for (let i = 0, t = t0; t < end; i++, t += step) {
        const f = notes[i % notes.length];
        if (!f) continue;
        const o = ac.createOscillator(),
          g = ac.createGain();
        o.type = type;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.45, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + step * 1.6);
        o.connect(g);
        g.connect(out);
        o.start(t);
        o.stop(t + step * 1.7);
      }
    } else {
      const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate),
        data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const n = ac.createBufferSource(),
        f = ac.createBiquadFilter(),
        g = ac.createGain();
      n.buffer = buf;
      n.loop = true;
      const [type, freq, vol] = {
        vagues: ['lowpass', 650, 0.9],
        vent: ['bandpass', 420, 1],
        pluie: ['highpass', 1800, 0.3],
        pas: ['lowpass', 260, 0]
      }[snd.preset];
      f.type = type;
      f.frequency.value = freq;
      g.gain.value = vol;
      n.connect(f);
      f.connect(g);
      g.connect(out);
      if (snd.preset === 'vagues' || snd.preset === 'vent') {
        const o = ac.createOscillator(),
          d = ac.createGain();
        o.frequency.value = snd.preset === 'vagues' ? 0.16 : 0.3;
        d.gain.value = snd.preset === 'vagues' ? 0.6 : 200;
        o.connect(d);
        d.connect(snd.preset === 'vagues' ? g.gain : f.frequency);
        o.start(t0);
        o.stop(end);
      }
      if (snd.preset === 'pas')
        for (let t = t0 + 0.1; t < end; t += 0.55) {
          g.gain.setValueAtTime(2, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
          g.gain.setValueAtTime(0, t + 0.15);
        }
      n.start(t0);
      n.stop(end);
    }
    this.setState({ playId: snd.id });
    this.soundEnd = setTimeout(done, snd.dur * 1000 + 100);
  }
  readVideo(e, done) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (!/^video\//.test(f.type)) return this.say('Choisis un fichier vidéo');
    const url = URL.createObjectURL(f),
      v = document.createElement('video');
    v.muted = true;
    v.preload = 'auto';
    v.playsInline = true;
    v.onerror = () => {
      URL.revokeObjectURL(url);
      this.say('Ce navigateur ne lit pas ce format : essaie un fichier MP4');
    };
    v.onloadeddata = () => {
      v.onseeked = () => {
        const k = Math.min(1, 960 / v.videoWidth),
          c = document.createElement('canvas');
        c.width = Math.round(v.videoWidth * k);
        c.height = Math.round(v.videoHeight * k);
        c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
        const q = v.videoWidth / v.videoHeight,
          dur = isFinite(v.duration) ? Math.max(1, Math.round(v.duration)) : 5,
          id = Math.max(0, ...this.state.clips.map((x) => x.id)) + 1;
        const videoKey = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
        this.files[videoKey] = f;
        this.urls[videoKey] = url;
        const clip = {
          id,
          title: f.name.replace(/\.[^.]+$/, '').slice(0, 40),
          prompt: 'Vidéo importée depuis ton appareil.',
          src: c.toDataURL('image/jpeg', 0.8),
          video: url,
          videoKey,
          cam: 'fixe',
          ratio: q > 1.2 ? '16:9' : q < 0.8 ? '9:16' : '1:1',
          dur,
          quality: v.videoHeight + 'p',
          at: Date.now()
        };
        v.onerror = null;
        this.setState({ clips: [clip].concat(this.state.clips) });
        done(id);
      };
      v.currentTime = isFinite(v.duration) ? Math.min(0.5, v.duration / 2) : 0.01;
    };
    v.src = url;
  }
  makeImages() {
    const s = this.state;
    if (this.imgTimer) return;
    if (!s.imgPrompt.trim() && !s.imgRefs.length) return this.setState({ imgErr: true });
    const pool = [SRC.pirogue, SRC.marche, SRC.dunes, SRC.baobab, SRC.corniche],
      top = Math.max(...s.images.map((i) => i.id));
    const src =
      s.imgRefs[0] || (s.imgType === 'Personnage' ? SRC.personnage : s.imgType === 'Produit' ? SRC.flacon : pool[top % pool.length]);
    const made = ['nature', 'doree', 'harmattan', 'fete']
      .slice(0, s.imgCount)
      .map((mood, i) => ({ id: top + 1 + i, src, mood, ratio: s.imgRatio, alt: (s.imgPrompt.trim() || 'Image') + ', version ' + (i + 1) }));
    this.setState({ images: made.concat(s.images), imgBoard: made.map((i) => i.id), imgSel: made[0].id, imgPct: 0, imgErr: false });
    this.imgTimer = setInterval(() => {
      const p = Math.min(100, this.state.imgPct + 4);
      this.setState({ imgPct: p });
      if (p === 100) {
        clearInterval(this.imgTimer);
        this.imgTimer = null;
      }
    }, 80);
  }
  makeSound() {
    const s = this.state,
      m = s.audioMode;
    if (s.audioBusy) return;
    if (m === 'read' && !s.script.trim()) return this.setState({ audioErr: true });
    const clip = s.clips.find((c) => c.id === s.audioClip) || s.clips[0],
      name = VOICES.find((v) => v[0] === s.voice)[1];
    if (m !== 'read' && !clip) return this.say("Importe d'abord une vidéo");
    const text = s.script.trim(),
      preset = FOLEY[s.foleyKind].find((x) => x[0] === s.preset);
    const snd =
      m === 'read'
        ? {
            kind: 'Voix',
            title: name,
            text,
            voice: s.voice,
            rate: s.rate,
            dur: Math.max(2, Math.round(text.split(/\s+/).length / (2.4 * s.rate)))
          }
        : m === 'swap'
          ? { kind: 'Voix', title: name + ', voix remplacée', text: 'Pour ' + clip.title, dub: true, dur: clip.dur }
          : m === 'dub'
            ? {
                kind: 'Voix',
                title: 'Doublage en ' + s.lang.toLowerCase(),
                text: 'Pour ' + clip.title + (s.lip ? ', lèvres ajustées' : ''),
                dub: true,
                dur: clip.dur
              }
            : { kind: s.foleyKind, title: preset[1], text: 'Pour ' + clip.title, preset: preset[0], dur: clip.dur };
    this.setState({ audioBusy: true, audioErr: false });
    this.audioTimer = setTimeout(() => {
      snd.id = Math.max(0, ...this.state.sounds.map((x) => x.id)) + 1;
      this.setState({
        audioBusy: false,
        soundFilter: 'Tous',
        sounds: [snd].concat(this.state.sounds),
        script: m === 'read' ? '' : this.state.script
      });
      this.say('Son ajouté à ta liste');
    }, 1200);
  }
  readImage(e, done) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (!/^image\//.test(f.type)) return this.say('Choisis un fichier image');
    const r = new FileReader();
    r.onload = () => done(r.result);
    r.readAsDataURL(f);
    e.target.value = '';
  }
  run(job) {
    if (this.timer) return this.say('Un plan est déjà en cours de génération');
    this.setState({ screen: 'generating', progress: 0, err: false, playing: false, job });
    this.timer = setInterval(() => {
      const p = Math.min(100, this.state.progress + 2);
      if (p < 100) return this.setState({ progress: p });
      clearInterval(this.timer);
      this.timer = null;
      const s = this.state,
        id = Math.max(0, ...s.clips.map((c) => c.id)) + 1,
        waiting = s.screen === 'generating';
      this.setState({ progress: 100, clips: [{ ...job, id, at: Date.now() }].concat(s.clips) });
      if (waiting) this.open(id);
      else this.say('Ton plan est prêt dans « Mes plans »');
    }, 110);
  }
  renderVals() {
    const s = this.state;
    const screen = s.screen,
      source = s.source || 'image',
      toolKey = s.tool || 'none';
    const set = (o) => () => this.setState(o);
    const byId = (id) => s.clips.find((c) => c.id === id);
    const track = s.track.map(byId).filter(Boolean);
    const sel = Math.min(s.sel, Math.max(0, track.length - 1));
    const clip = byId(s.clipId) || s.clips[0] || { title: '', prompt: '', cam: 'fixe', ratio: '16:9', dur: 5 };
    const isMontage = screen === 'montage',
      isResult = screen === 'result',
      isGenerating = screen === 'generating',
      isCreate = screen === 'create';
    const fromVideo = isCreate && source === 'video',
      fromImage = isCreate && source === 'image';
    const ref = byId(s.refId) || s.clips[0];
    const tool = TOOLS.find((t) => t.key === toolKey);
    const toolValue =
      tool && tool.options.some((o) => o[0] === s.toolValue)
        ? s.toolValue
        : tool && tool.options.length
          ? tool.options[tool.options.length > 2 ? 1 : 0][0]
          : null;
    const job = s.job || s.clips[0] || clip;
    const shown = isMontage
      ? track[sel]
      : isResult
        ? clip
        : isGenerating
          ? job
          : fromVideo && ref
            ? { ...ref, ratio: s.ratio }
            : { src: s.src, cam: s.cam, ratio: s.ratio, dur: s.dur, title: 'Image de départ' };
    const dur = shown ? shown.dur : 5;
    const clipVideo = ((isResult || isMontage) && shown && shown.video) || '',
      canPlay = (isResult || (isMontage && !!shown)) && !clipVideo;
    const camLabel = (k) => CAMS.find((c) => c[0] === k)[1];
    const opt = (key, val, cur, label) => ({
      label: label || val,
      on: cur === val,
      bg: cur === val ? 'var(--seg)' : 'transparent',
      pick: set({ [key]: val })
    });
    const total = track.reduce((a, c) => a + c.dur, 0);
    const swap = (d) => () => {
      const j = sel + d;
      if (j < 0 || j >= track.length) return;
      const t = track.map((c) => c.id);
      const x = t[sel];
      t[sel] = t[j];
      t[j] = x;
      this.setState({ track: t, sel: j });
    };
    const samples = [
      ['pirogue', 'Pirogue au coucher du soleil'],
      ['corniche', 'Voiture sur la corniche'],
      ['flacon', 'Flacon de parfum']
    ].map((a) => ({ src: SRC[a[0]], alt: a[1] }));
    if (s.custom) samples[2] = { src: s.custom, alt: 'Ton image' };
    else if (!samples.some((x) => x.src === s.src)) samples[2] = { src: s.src, alt: 'Image du plan' };
    const library = s.clips.filter((c) => s.filter === 'Tous' || (s.filter === 'Favoris' && c.fav) || c.ratio === s.filter);
    const picking = isCreate && !!s.picking;
    const playState = isCreate || s.playing ? 'running' : 'paused';
    const mood = moodOf(isCreate ? s.mood : shown && shown.mood);
    const pending = !!this.timer;
    const mode = s.mode || 'nuit',
      night = mode === 'nuit';
    const pic = s.images.find((i) => i.id === s.imgSel) || s.images[0];
    const imgCard = (i) => ({
      src: i.src,
      alt: i.alt,
      filter: moodOf(i.mood)[3],
      frame: RATIO[i.ratio],
      on: i.id === s.imgSel,
      ring: i.id === s.imgSel ? ON : 'transparent'
    });
    const span = total || 20,
      sid = (id) => s.sounds.find((x) => x.id === id),
      tapeItem = s.tapeSel === null ? null : s.tape[s.tapeSel],
      tapeSnd = tapeItem && sid(tapeItem.sid);
    const am = s.audioMode,
      PLAY = 'M5 2l13 8-13 8z',
      PAUSE = 'M4 2h4v16H4zM12 2h4v16h-4z',
      soft = (on) => (on ? 'var(--pick)' : 'var(--bg)');
    return {
      isImage: screen === 'image',
      isAudio: screen === 'audio',
      clipVideo,
      goImage: () => this.go('image'),
      goAudio: () => this.go('audio'),
      isGrid: s.view === 'grid',
      isList: s.view === 'list',
      views: [
        ['grid', 'Grille'],
        ['list', 'Liste']
      ].map((v) => ({ label: v[1], on: s.view === v[0], bg: s.view === v[0] ? 'var(--bg)' : 'transparent', pick: set({ view: v[0] }) })),
      importClip: (e) => this.readVideo(e, (id) => this.open(id)),
      board: s.imgBoard.map((id) => s.images.find((i) => i.id === id)).map((i) => ({ ...imgCard(i), pick: set({ imgSel: i.id }) })),
      gallery: s.images
        .filter((i) => !s.imgBoard.includes(i.id))
        .slice(0, 12)
        .map((i) => ({
          ...imgCard(i),
          pick: () => {
            if (!this.imgTimer) this.setState({ imgBoard: [i.id], imgSel: i.id });
          }
        })),
      imgReveal: 'inset(0 ' + (100 - s.imgPct) + '% 0 0)',
      imgStatus: s.imgPct < 100 ? 'Création des images, ' + s.imgPct + '%' : "Que faire de l'image choisie ?",
      imgGenLabel: s.imgPct < 100 ? 'Création en cours' : 'Créer les images',
      generateImages: () => this.makeImages(),
      imgTypes: ['Scène', 'Personnage', 'Produit'].map((t) => opt('imgType', t, s.imgType)),
      imgTypeHint: {
        Scène: 'Un décor ou une action, prêt à animer.',
        Personnage: 'La même personne de face, de dos et en portrait.',
        Produit: "Un objet mis en valeur, comme sur une photo d'annonce."
      }[s.imgType],
      imgPrompt: s.imgPrompt,
      setImgPrompt: (e) => this.setState({ imgPrompt: e.target.value, imgErr: false }),
      imgErr: s.imgErr,
      imgRefs: s.imgRefs.map((src, i) => ({
        src,
        label: 'Retirer la référence ' + (i + 1),
        remove: set({ imgRefs: s.imgRefs.filter((_, j) => j !== i) })
      })),
      canAddImgRef: s.imgRefs.length < 4,
      uploadImgRef: (e) => this.readImage(e, (src) => this.setState({ imgRefs: this.state.imgRefs.concat(src), imgErr: false })),
      imgRatios: Object.keys(RATIO).map((x) => opt('imgRatio', x, s.imgRatio)),
      imgCounts: [1, 2, 4].map((x) => opt('imgCount', x, s.imgCount, String(x))),
      useStart: set({
        screen: 'create',
        source: 'image',
        src: pic.src,
        mood: pic.mood,
        ratio: pic.ratio,
        picking: false,
        prompt: '',
        err: false
      }),
      useEnd: set({ screen: 'create', source: 'image', end: pic.src, picking: false }),
      useCast: () => {
        if (s.cast.length >= 4 && !s.cast.includes(pic.src)) return this.say('Quatre images maximum : retires-en une dans Vidéo');
        this.setState({
          screen: 'create',
          source: 'video',
          picking: false,
          cast: s.cast.includes(pic.src) ? s.cast : s.cast.concat(pic.src)
        });
      },
      audioModes: [
        ['read', 'Lire un texte'],
        ['swap', 'Changer la voix'],
        ['dub', 'Traduire'],
        ['foley', 'Bruiter']
      ].map((x) => ({ label: x[1], on: am === x[0], bg: soft(am === x[0]), pick: set({ audioMode: x[0], audioErr: false }) })),
      audioHint: {
        read: 'Une voix lit ton texte, pour une narration ou une publicité.',
        swap: "Le jeu et le rythme d'origine sont gardés, seule la voix change.",
        dub: 'Les paroles de ta vidéo sont dites dans une autre langue.',
        foley: 'Ajoute une ambiance sonore ou une musique calée sur ta vidéo.'
      }[am],
      needsClip: am !== 'read',
      needsText: am === 'read',
      needsVoice: am === 'read' || am === 'swap',
      isDub: am === 'dub',
      isFoley: am === 'foley',
      audioClips: s.clips
        .slice(0, 3)
        .concat(s.clips.slice(3).filter((c) => c.id === s.audioClip))
        .slice(-3)
        .map((c) => ({
          src: c.src,
          alt: c.title,
          filter: moodOf(c.mood)[3],
          on: c.id === s.audioClip,
          ring: c.id === s.audioClip ? 'var(--blue)' : 'transparent',
          pick: set({ audioClip: c.id })
        })),
      importForAudio: (e) => this.readVideo(e, (id) => this.setState({ audioClip: id })),
      script: s.script,
      setScript: (e) => this.setState({ script: e.target.value, audioErr: false }),
      audioErr: s.audioErr,
      voices: VOICES.map((v) => ({
        label: v[1],
        text: v[2],
        on: s.voice === v[0],
        bg: soft(s.voice === v[0]),
        pick: set({ voice: v[0] })
      })),
      rates: [
        [0.8, 'Lent'],
        [1, 'Normal'],
        [1.25, 'Rapide']
      ].map((x) => opt('rate', x[0], s.rate, x[1])),
      langs: ['Anglais', 'Wolof', 'Espagnol', 'Arabe'].map((x) => opt('lang', x, s.lang)),
      lips: [
        [true, 'Oui'],
        [false, 'Non']
      ].map((x) => opt('lip', x[0], s.lip, x[1])),
      foleyKinds: [
        ['Bruitage', 'Un bruitage'],
        ['Musique', 'Une musique']
      ].map((x) => ({ ...opt('foleyKind', x[0], s.foleyKind, x[1]), pick: set({ foleyKind: x[0], preset: FOLEY[x[0]][0][0] }) })),
      presets: FOLEY[s.foleyKind].map((x) => ({
        label: x[1],
        on: s.preset === x[0],
        bg: soft(s.preset === x[0]),
        pick: set({ preset: x[0] })
      })),
      generateSound: () => this.makeSound(),
      audioGenLabel: s.audioBusy
        ? 'Création en cours'
        : { read: 'Créer la voix', swap: 'Changer la voix', dub: 'Traduire la vidéo', foley: 'Créer le son' }[am],
      soundFilters: [
        ['Tous', 'Tous'],
        ['Voix', 'Voix'],
        ['Bruitage', 'Bruitages'],
        ['Musique', 'Musiques']
      ].map((x) => ({
        label: x[1],
        on: s.soundFilter === x[0],
        bg: s.soundFilter === x[0] ? 'var(--bg)' : 'transparent',
        pick: set({ soundFilter: x[0] })
      })),
      sounds_list: s.sounds
        .filter((x) => s.soundFilter === 'Tous' || x.kind === s.soundFilter)
        .map((x) => ({
          title: x.title,
          sub: x.text,
          dur: x.dur,
          wave: wave(x.id),
          color: 'var(--muted)',
          icon: s.playId === x.id ? PAUSE : PLAY,
          playLabel: (s.playId === x.id ? 'Arrêter ' : 'Écouter ') + x.title,
          play: () => this.playSound(x),
          add: () => {
            const at = s.tape.reduce((a, t) => {
              const o = sid(t.sid);
              return o && o.kind === x.kind ? Math.max(a, t.at + o.dur) : a;
            }, 0);
            if (at >= span) return this.say('Cette piste est pleine : retire un son ou ajoute un plan');
            this.setState({ tape: s.tape.concat({ sid: x.id, at }), tapeSel: s.tape.length });
            this.say('Son posé sur le montage');
          }
        })),
      lanes: Object.keys(LANE).map((k) => ({
        label: k,
        color: LANE[k],
        blocks: s.tape
          .map((t, i) => ({ t, i, o: sid(t.sid) }))
          .filter((b) => b.o && b.o.kind === k && b.t.at < span)
          .map((b) => ({
            title: b.o.title,
            left: (b.t.at / span) * 100 + '%',
            width: (Math.min(b.o.dur, span - b.t.at) / span) * 100 + '%',
            on: s.tapeSel === b.i,
            ring: s.tapeSel === b.i ? '#fff' : 'transparent',
            pick: set({ tapeSel: s.tapeSel === b.i ? null : b.i })
          }))
      })),
      tapeSel: !!tapeSnd,
      tapeTitle: tapeSnd ? tapeSnd.title : '',
      tapePlay: () => this.playSound(tapeSnd),
      tapePlayLabel: tapeSnd && s.playId === tapeSnd.id ? 'Arrêter' : 'Écouter',
      tapeRemove: set({ tape: s.tape.filter((_, i) => i !== s.tapeSel), tapeSel: null }),
      picking,
      notPicking: !picking,
      moodLabel: mood[1],
      moodFilter: mood[3],
      togglePicker: set({ picking: !picking }),
      closePicker: set({ picking: false }),
      moods: MOODS.map((m) => ({
        label: m[1],
        text: m[2],
        filter: m[3],
        on: s.mood === m[0],
        ring: s.mood === m[0] ? ON : 'transparent',
        pick: set({ mood: m[0], picking: true })
      })),
      endSrc: fromImage ? s.end : '',
      noEnd: !s.end,
      showEnd: fromImage && !!s.end,
      removeEnd: set({ end: '' }),
      uploadEnd: (e) => this.readImage(e, (src) => this.setState({ end: src })),
      startText: s.startText,
      setStart: (e) => this.setState({ startText: e.target.value }),
      goCreateImage: () =>
        this.setState({
          prompt: s.startText.trim() || s.prompt,
          startText: '',
          err: false,
          screen: 'create',
          source: 'image',
          picking: false,
          playing: false
        }),
      recents: s.clips.slice(0, 3).map((c) => ({
        src: c.src,
        title: c.title,
        created: madeOn(c),
        dur: c.dur,
        filter: moodOf(c.mood)[3],
        open: () => this.open(c.id)
      })),
      pending,
      pendingSrc: job.src,
      follow: () => this.go('generating'),
      isFav: !!clip.fav,
      favLabel: clip.fav ? 'Retirer des favoris' : 'Mettre en favori',
      toggleFav: set({ clips: s.clips.map((c) => (c.id === clip.id ? { ...c, fav: !c.fav } : c)) }),
      copyPrompt: () => {
        const no = () => this.say('Copie refusée par le navigateur : sélectionne le texte');
        try {
          navigator.clipboard.writeText(clip.prompt).then(() => this.say('Texte copié'), no);
        } catch {
          no();
        }
      },
      mode,
      modeLabel: night ? 'Thème jour' : 'Thème nuit',
      modeIcon: night
        ? 'M10 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8M10 1v1M10 18v1M1 10h1M18 10h1M3.6 3.6l.7.7M15.7 15.7l.7.7M3.6 16.4l.7-.7M15.7 4.3l.7-.7'
        : 'M17 12A7.5 7.5 0 0 1 8 3a7.5 7.5 0 1 0 9 9z',
      toggleMode: () => {
        const next = night ? 'jour' : 'nuit';
        this.setState({ mode: next });
        try {
          localStorage.setItem('openstudio-theme', next);
        } catch {
          /* stockage indisponible */
        }
      },
      nav: [
        ['ideas', 'Accueil'],
        ['image', 'Image'],
        ['create', 'Vidéo'],
        ['audio', 'Audio'],
        ['library', 'Mes plans'],
        ['montage', 'Montage']
      ].map((n) => {
        const on = n[0] === screen || (n[0] === 'create' && isGenerating) || (n[0] === 'library' && isResult);
        return {
          label: n[1],
          bg: on ? 'var(--bg)' : 'transparent',
          current: on ? 'page' : 'false',
          href: PATHS[n[0] === 'create' && this.timer ? 'generating' : n[0]]
        };
      }),
      isStudio: !['library', 'ideas', 'image', 'audio'].includes(screen),
      isIdeas: screen === 'ideas',
      fromVideo,
      fromImage,
      isTool: isResult && !!tool,
      isDetail: isResult && !tool,
      isLibrary: screen === 'library',
      isCreate,
      isGenerating,
      isResult,
      isMontage,
      isForm: isCreate,
      job: { ...job, camLabel: camLabel(job.cam), quality: job.quality || '1080p', moodLabel: moodOf(job.mood)[1] },
      showRefVideo: fromVideo && !!s.refUrl,
      refUrl: s.refUrl,
      isEmptyMontage: isMontage && !track.length,
      hasImage: !!shown,
      canPlay,
      stageSrc: shown ? shown.src : '',
      stageAlt: shown ? shown.title : '',
      frameRatio: RATIO[isMontage ? s.exportRatio : shown ? shown.ratio : '16:9'],
      dim: isGenerating ? 'grayscale(1) brightness(.45)' : mood[3],
      // L'état lecture ou pause fait partie de la propriété animation : la séparer provoque un conflit de styles dans React.
      stageAnim:
        isGenerating || !shown
          ? 'none'
          : `os-${shown.cam} ${dur}s ${isCreate ? 'ease-in-out infinite alternate' : 'linear infinite'} ${playState}`,
      barAnim: `os-bar ${dur}s linear infinite ${playState}`,
      stageDur: dur + ' s',
      playLabel: s.playing ? 'Mettre en pause' : 'Lire',
      playIcon: s.playing ? 'M4 2h4v16H4zM12 2h4v16h-4z' : 'M5 2l13 8-13 8z',
      togglePlay: set({ playing: !s.playing }),
      pct: s.progress + '%',
      reveal: 'inset(0 ' + (100 - s.progress) + '% 0 0)',
      stepLabel: s.progress < 25 ? 'Lecture de ta description' : s.progress < 85 ? 'Animation des images' : 'Finitions',
      cancel: () => {
        clearInterval(this.timer);
        this.timer = null;
        this.go('create');
      },
      cams: CAMS.map((c) => ({
        label: c[1],
        icon: c[2],
        on: s.cam === c[0],
        bg: s.cam === c[0] ? ON : 'var(--panel)',
        fg: s.cam === c[0] ? '#0F2A33' : 'var(--ink)',
        pick: set({ cam: c[0] })
      })),
      samples: samples.map((x) => ({
        ...x,
        on: s.src === x.src,
        ring: s.src === x.src ? 'var(--blue)' : 'transparent',
        pick: set({ src: x.src })
      })),
      upload: (e) => this.readImage(e, (src) => this.setState({ custom: src, src })),
      sources: [
        ['image', "Partir d'une image"],
        ['video', "Partir d'une vidéo"]
      ].map((x) => ({
        label: x[1],
        on: source === x[0],
        bg: source === x[0] ? 'var(--seg)' : 'transparent',
        pick: set({ source: x[0], err: false })
      })),
      keeps: [
        ['motion', 'Garder le mouvement', 'Mêmes gestes, même caméra. Décor et personnages nouveaux.'],
        ['element', 'Garder la scène', 'Même vidéo, avec un autre personnage ou un autre produit.']
      ].map((x) => ({
        label: x[1],
        text: x[2],
        on: s.keep === x[0],
        bg: s.keep === x[0] ? ON : 'var(--panel)',
        fg: s.keep === x[0] ? '#0F2A33' : 'var(--ink)',
        pick: set({ keep: x[0], err: false })
      })),
      refs: s.clips
        .filter((c) => c.ratio === '16:9')
        .slice(0, 3)
        .map((c) => {
          const on = !s.refUrl && ref && ref.id === c.id;
          return { src: c.src, alt: c.title, on, ring: on ? 'var(--blue)' : 'transparent', pick: set({ refId: c.id, refUrl: '' }) };
        }),
      uploadVideo: (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        if (!/^video\//.test(f.type)) return this.say('Choisis un fichier vidéo');
        if (s.refUrl) URL.revokeObjectURL(s.refUrl);
        this.setState({ refUrl: URL.createObjectURL(f) });
      },
      cast: s.cast.map((src, i) => ({ src, label: "Retirer l'image " + (i + 1), remove: set({ cast: s.cast.filter((_, j) => j !== i) }) })),
      canAddCast: s.cast.length < 4,
      uploadCast: (e) => this.readImage(e, (src) => this.setState({ cast: this.state.cast.concat(src), err: false })),
      promptLabel: source === 'video' ? 'Que faut-il changer ?' : 'Que se passe-t-il dans le plan ?',
      promptHint:
        source === 'video' ? 'Exemple : remplace le désert par une plage au lever du jour.' : 'Décris le sujet, son action et la lumière.',
      errText: source === 'video' ? 'Ajoute une image ou décris le changement.' : "Décris l'action du plan pour lancer la génération.",
      qualities: ['720p', '1080p'].map((q) => opt('quality', q, s.quality)),
      sounds: [
        [true, 'Avec'],
        [false, 'Sans']
      ].map((x) => opt('sound', x[0], s.sound, x[1])),
      prompt: source === 'video' ? s.change : s.prompt,
      setPrompt: (e) => this.setState({ [source === 'video' ? 'change' : 'prompt']: e.target.value, err: false }),
      err: s.err,
      promptBorder: s.err ? 'var(--danger)' : 'var(--edge)',
      ratios: Object.keys(RATIO).map((r) => opt('ratio', r, s.ratio)),
      durs: [5, 10].map((d) => opt('dur', d, s.dur, d + ' s')),
      generate: () => {
        const text = (source === 'video' ? s.change : s.prompt).trim();
        if (!text && !(source === 'video' && s.cast.length)) return this.setState({ err: true });
        const base = { ratio: s.ratio, dur: s.dur, quality: s.quality, sound: s.sound, mood: s.mood };
        if (source === 'image')
          return this.run({
            ...base,
            title: text
              .split(/\s+/)
              .slice(0, 4)
              .join(' ')
              .replace(/[.,;:]$/, ''),
            prompt: text,
            src: s.src,
            cam: s.cam
          });
        this.run({
          ...base,
          title: s.keep === 'motion' ? 'Mouvement repris' : 'Scène revisitée',
          prompt: text || 'Avec tes personnages et objets.',
          src: s.keep === 'motion' && s.cast[0] ? s.cast[0] : ref ? ref.src : SRC.pirogue,
          cam: ref ? ref.cam : 'fixe'
        });
      },
      clip: {
        ...clip,
        created: madeOn(clip),
        camLabel: camLabel(clip.cam),
        quality: clip.quality || '1080p',
        moodLabel: moodOf(clip.mood)[1]
      },
      tools: TOOLS.map((t) => ({
        label: t.label,
        text: t.text,
        on: t.key === toolKey,
        bg: t.key === toolKey ? 'var(--pick)' : 'var(--panel)',
        pick: set({ tool: t.key, toolValue: null, err: false })
      })),
      tool: { ...(tool || TOOLS[0]), has_options: !!(tool && tool.options.length) },
      toolOptions: tool
        ? tool.options.map((o) => ({
            label: o[1],
            on: o[0] === toolValue,
            bg: o[0] === toolValue ? 'var(--pick)' : 'var(--bg)',
            pick: set({ toolValue: o[0] })
          }))
        : [],
      change: s.change,
      setChange: (e) => this.setState({ change: e.target.value, err: false }),
      closeTool: set({ tool: 'none', err: false }),
      runTool: () => {
        const copy = { ...clip };
        delete copy.id;
        delete copy.fav;
        if (tool.key === 'retouch' && !s.change.trim()) return this.setState({ err: true });
        if (tool.key === 'retouch') copy.prompt = s.change.trim();
        if (tool.key === 'extend') copy.dur = clip.dur + toolValue;
        if (tool.key === 'reframe') copy.ratio = toolValue;
        if (tool.key === 'enhance') copy.quality = toolValue;
        if (tool.key === 'relight') copy.mood = toolValue;
        this.run({
          quality: '1080p',
          ...copy,
          title:
            clip.title.replace(/ \(.*\)$/, '') +
            ' (' +
            {
              retouch: 'retouché',
              extend: 'prolongé',
              reframe: 'recadré',
              relight: 'rééclairé',
              cutout: 'détouré',
              smooth: 'fluidifié',
              enhance: 'amélioré'
            }[tool.key] +
            ')'
        });
      },
      themes: ['Tous', 'Produit', 'Voyage', 'Récit'].map((t) => ({
        ...opt('theme', t, s.theme),
        bg: s.theme === t ? 'var(--bg)' : 'transparent'
      })),
      ideas: IDEAS.filter((i) => s.theme === 'Tous' || i[1] === s.theme).map((i) => ({
        title: i[0],
        src: SRC[i[2]],
        text: i[6],
        meta: camLabel(i[3]) + ', ' + i[4] + ', ' + i[5] + ' s',
        use: set({
          screen: 'create',
          mood: 'nature',
          picking: false,
          end: '',
          source: 'image',
          src: SRC[i[2]],
          cam: i[3],
          ratio: i[4],
          dur: i[5],
          prompt: i[6],
          err: false
        })
      })),
      addToMontage: () => this.add(clip.id),
      edit: () =>
        this.setState({
          screen: 'create',
          source: 'image',
          mood: clip.mood || 'nature',
          picking: false,
          end: '',
          quality: clip.quality === '720p' ? '720p' : '1080p',
          dur: clip.dur > 5 ? 10 : 5,
          prompt: clip.prompt,
          src: clip.src,
          cam: clip.cam,
          ratio: clip.ratio
        }),
      download: () => this.say('Prototype : le téléchargement attend le moteur vidéo'),
      removeClip: () => {
        this.setState({ clips: s.clips.filter((c) => c.id !== clip.id), track: s.track.filter((id) => id !== clip.id), screen: 'library' });
        this.say('Plan supprimé');
      },
      track: track.map((c, i) => ({
        src: c.src,
        filter: moodOf(c.mood)[3],
        dur: c.dur,
        label: c.dur + ' s',
        on: i === sel,
        ring: i === sel ? ON : 'transparent',
        pick: set({ sel: i })
      })),
      moveLeft: swap(-1),
      moveRight: swap(1),
      removeTrack: () => this.setState({ track: track.map((c) => c.id).filter((_, i) => i !== sel), sel: Math.max(0, sel - 1) }),
      montageSummary:
        track.length +
        (track.length > 1 ? ' plans' : ' plan') +
        ', ' +
        total +
        ' secondes au total, ' +
        s.tape.length +
        (s.tape.length > 1 ? ' sons.' : ' son.'),
      exports: [
        ['16:9', 'YouTube'],
        ['9:16', 'TikTok, Reels, Shorts'],
        ['1:1', 'Publication carrée']
      ].map((x) => ({
        label: x[0],
        use: x[1],
        on: s.exportRatio === x[0],
        bg: s.exportRatio === x[0] ? 'var(--pick)' : 'var(--bg)',
        pick: set({ exportRatio: x[0] })
      })),
      exportVideo: () =>
        this.say(track.length ? "Prototype : l'export attend le moteur vidéo" : "Ajoute au moins un plan avant d'exporter"),
      goPlans: () => this.go('library'),
      goCreate: () => this.go('create'),
      filters: ['Tous', 'Favoris']
        .concat(Object.keys(RATIO))
        .map((f) => ({ ...opt('filter', f, s.filter), bg: s.filter === f ? 'var(--bg)' : 'transparent' })),
      library: library.map((c) => ({
        src: c.src,
        title: c.title,
        prompt: c.prompt,
        created: madeOn(c),
        openLabel: 'Ouvrir ' + c.title,
        filter: moodOf(c.mood)[3],
        frame: RATIO[c.ratio],
        meta: camLabel(c.cam) + ', ' + c.ratio + ', ' + c.dur + ' s',
        open: () => this.open(c.id),
        add: () => this.add(c.id)
      })),
      noClips: !library.length,
      resetDemo: () => this.resetDemo(),
      toast: s.toast
    };
  }
  render() {
    const v = this.renderVals();
    return (
      <div
        className="os"
        data-mode={v.mode}
        style={{
          minHeight: '100vh',
          boxSizing: 'border-box',
          background: 'var(--bg)',
          color: 'var(--ink)',
          fontFamily: 'var(--font-text)',
          fontSize: '15px',
          lineHeight: '1.45',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <Header v={v} />
        {v.isIdeas ? <HomeScreen v={v} /> : null}
        {v.isImage ? <ImageScreen v={v} /> : null}
        {v.isStudio ? <StudioScreen v={v} /> : null}
        {v.isAudio ? <AudioScreen v={v} /> : null}
        {v.isLibrary ? <LibraryScreen v={v} /> : null}
        {v.toast ? (
          <div
            role="status"
            style={{
              position: 'fixed',
              left: '50%',
              bottom: '24px',
              transform: 'translateX(-50%)',
              width: 'max-content',
              maxWidth: 'calc(100% - 48px)',
              boxSizing: 'border-box',
              background: 'var(--ink)',
              color: 'var(--panel)',
              borderRadius: '8px',
              padding: '14px 20px',
              fontWeight: '600'
            }}
          >
            {v.toast}
          </div>
        ) : null}
      </div>
    );
  }
}
