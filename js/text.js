// All words the app shows, in English and Spanish.
// Pet lines are written per personality; they change HOW Lulu says things, never WHAT the plant needs.

export const UI = {
  en: {
    chooseLang: 'Choose your language', continue: 'Continue', back: 'Back', save: 'Save', send: 'Send', cancel: 'Cancel', done: 'Done',
    consentTitle: 'Before we start',
    consentBody: 'This is a short study for an HCI class at Simon Fraser University. For about two days you will live with a peace lily and its virtual pet on your phone. The app records what you do in it (care reports, taps, photos of the plant) with the time. Photos should show only the plant. You can stop at any moment, and your answers are anonymous (you only have a participant code). Peace lilies are toxic if chewed: keep it away from pets and small children.',
    consentCheck: 'I agree to take part in this study (required)',
    consentPhotos: 'I agree that photos of my plant may appear in the final paper (optional)',
    consentNotif: 'I agree that the researcher may send me messages from my plant on WhatsApp (optional)',
    notifTitle: 'Notifications from your plant', notifHint: 'Your plant sends notifications through ntfy, a free app with no account. It only receives messages; it never sees your data.',
    notifSteps: ['Install the ntfy app (App Store or Google Play).', 'In ntfy, tap + and subscribe to this topic:', 'Tap "Send a test" and check that it arrives. On iPhone, allow notifications when ntfy asks.'],
    notifOpen: 'Open in ntfy', notifCopy: 'Copy topic', notifCopied: 'Copied ✓', notifTest: 'Send a test', notifTestSent: 'Test sent. Did it arrive?', notifTestMsg: 'Hi! This is how I will talk to you 🌱',
    notifDone: 'It arrived', notifSkip: 'Skip for now', notifLater: 'You can set this up later in Profile.', notifSetup: 'Set up notifications',
    signalTitle: 'A message from {name}', signalOk: 'OK',
    preTitle: 'About you', preHint: 'Takes about 2 minutes.',
    age: 'Age', gender: 'Gender', genderOpts: ['Woman', 'Man', 'Non-binary', 'Other', 'Prefer not to say'], living: 'Who do you live with?', livingOpts: ['Alone', 'Roommates', 'Family', 'Partner'],
    pets: 'Do you have a pet?', yes: 'Yes', no: 'No',
    plantsNow: 'How many plants do you care for now?', plantsOpts: ['0', '1–2', '3 or more'],
    peaceBefore: 'Have you cared for a peace lily before?',
    likePlants: 'I like plants', likeGames: 'I like games where you care for a character (Tamagotchi, Animal Crossing…)', neverPlayed: 'Never played',
    disagree: 'Strongly disagree', agree: 'Strongly agree',
    iosTitle: 'How close do you feel to your plant?', iosHint: 'Each picture has two circles: one is you, the other is your plant. The more they overlap, the closer you feel to it. Pick the picture that fits best.', me: 'Me', plant: 'Plant', plantShort: 'Plant', iosFar: '1 = not close at all', iosClose: '7 = very close',
    godTitle: 'How does your plant seem to you right now?', godHint: 'Choose a point between each pair of words.',
    god: [['Dead', 'Alive'], ['Stagnant', 'Lively'], ['Mechanical', 'Organic'], ['Artificial', 'Lifelike'], ['Inert', 'Interactive'], ['Apathetic', 'Responsive']],
    scheduleTitle: 'Your day', scheduleHint: 'So your plant rests when you rest, and only talks to you when you are around.',
    wake: 'I usually wake up at', leave: 'I usually leave home at', home: 'I usually get home at', sleep: 'I usually go to sleep at',
    placeTitle: 'Find a spot for your plant', placeHint: 'Put the plant where it will live for the next two days (bright, but not in direct sun). Then take a close photo of the plant only, so it fills most of the picture.', placeLow: 'I can barely see the plant. Try a closer photo where the leaves fill the picture.',
    takePhoto: 'Take a photo', retake: 'Retake', photoOk: 'Got it!',
    seedTitle: 'Your seed is waking up', seedHint: 'The seed is getting to know your plant and its spot. Please do not water or move the plant meanwhile. You can close the app.',
    seedLeft: 'about {t} left', seedTap: 'Tap the seed', hatchTitle: 'Your plant sprouted!', hatchHint: 'This is its personality. Give it a name.',
    namePh: 'Name', nameBtn: 'Meet your plant',
    tabHome: 'Home', tabProfile: 'Profile',
    evidence: 'Soil: {soil} · Light: {light} · Leaves: {leaves} · Last photo: {photo}',
    soil: { dry: 'dry', low: 'a bit dry', ok: 'OK', wet: 'wet' }, lightW: { low: 'low', mid: 'OK', high: 'bright' }, leavesW: { up: 'up', down: 'down' },
    never: 'never', ago: '{t} ago', min: 'min', h: 'h', d: 'd',
    tapHint: 'Tap {name} to talk',
    careTitle: 'Tell {name} what you did',
    sensedConfirm: 'Yes! I already felt it 💧', careWater: 'I watered', careMist: 'I misted', careWipe: 'I wiped the leaves', careLight: 'I moved it · photo',
    careNote: 'The sensors are not very precise, so telling your plant (and sending photos) helps it understand you.',
    photoSend: 'Send photo', photoWhy: 'Take a photo of the plant in its new spot.',
    finalBanner: 'The study is ending. Please answer the last questions.', finalBtn: 'Answer',
    finalTitle: 'Last questions', thanks: 'Thank you! You can keep the app open, but the study is over.',
    attrTitle: 'Who decided what the pet did?', attrHint: 'Split 100 points between the three. Total: {n}/100',
    attr: ['The plant', 'Me', 'Chance'],
    susTitle: 'About the app',
    sus: ['I think that I would like to use this app frequently.', 'I found the app unnecessarily complex.', 'I thought the app was easy to use.', 'I think that I would need the support of a technical person to be able to use this app.', 'I found the various functions in this app were well integrated.', 'I thought there was too much inconsistency in this app.', 'I would imagine that most people would learn to use this app very quickly.', 'I found the app very cumbersome to use.', 'I felt very confident using the app.', 'I needed to learn a lot of things before I could get going with this app.'],
    comment: 'Anything else you want to tell us? (optional)',
    profileAbout: 'Personality', diary: 'Our days together', guide: 'How to care for {name}', settings: 'Settings', study: 'About the study',
    guideBody: ['Water when the top 2–3 cm of soil feel dry, usually about once a week.', 'Bright, indirect light. Direct sun burns the leaves.', 'Drooping leaves with dry soil = thirsty. Drooping leaves with wet soil = too much water: let it dry.', 'Mist the leaves now and then, and wipe the dust off so they can breathe.', 'Toxic if chewed: keep away from pets and small children.'],
    language: 'Language', mySchedule: 'My schedule', studyBody: 'An HCI class project at Simon Fraser University. Questions? Contact the researcher who gave you the plant.',
    poles: ['Eager', 'Expressive', 'Patient', 'Reserved'],
    days: '{n} days together', day1: '1 day together', diaryEmpty: 'Nothing yet. Your story starts now.',
    ev: { water: 'You watered {name}', mist: 'You misted {name}', wipe: 'You wiped {name}\'s leaves', light: 'You moved {name} and sent a photo', hatch: '{name} sprouted', photo: 'Photo sent' },
    tooSoon: { water: 'Watering {name} this often can hurt her. Let her drink what she has first.', mist: 'Misting {name} this often can cause fungus. Give her leaves time to dry.', wipe: '{name}\'s leaves are already clean. Wiping too much can damage them.', light: 'Moving {name} this often stresses her. Let her get used to her spot.' },
    demo: 'Demo mode: data stays in this browser.', missingCode: 'This link has no participant code. Ask the researcher for your link.'
  },
  es: {
    chooseLang: 'Elige tu idioma', continue: 'Continuar', back: 'Atrás', save: 'Guardar', send: 'Enviar', cancel: 'Cancelar', done: 'Listo',
    consentTitle: 'Antes de empezar',
    consentBody: 'Este es un estudio corto para una clase de HCI en Simon Fraser University. Durante unos dos días vas a convivir con una peace lily y su mascota virtual en tu celular. La app registra lo que haces en ella (avisos de cuidado, toques y fotos de la planta) con la hora. Las fotos deben mostrar solo la planta. Puedes dejar el estudio cuando quieras, y tus respuestas son anónimas (solo tienes un código de participante). La peace lily es tóxica si se muerde: mantenla lejos de mascotas y niños pequeños.',
    consentCheck: 'Acepto participar en este estudio (obligatorio)',
    consentPhotos: 'Acepto que las fotos de mi planta aparezcan en el paper final (opcional)',
    consentNotif: 'Acepto que la investigadora me mande mensajes de mi planta por WhatsApp (opcional)',
    notifTitle: 'Notificaciones de tu planta', notifHint: 'Tu planta te manda notificaciones a través de ntfy, una app gratis y sin cuenta. Solo recibe mensajes; nunca ve tus datos.',
    notifSteps: ['Instala la app ntfy (App Store o Google Play).', 'En ntfy, toca + y suscríbete a este tema:', 'Toca "Enviar prueba" y revisa que llegue. En iPhone, permite las notificaciones cuando ntfy te lo pida.'],
    notifOpen: 'Abrir en ntfy', notifCopy: 'Copiar tema', notifCopied: 'Copiado ✓', notifTest: 'Enviar prueba', notifTestSent: 'Prueba enviada. ¿Te llegó?', notifTestMsg: '¡Hola! Así te voy a hablar 🌱',
    notifDone: 'Sí llegó', notifSkip: 'Ahora no', notifLater: 'Puedes configurarlo después en Perfil.', notifSetup: 'Configurar notificaciones',
    signalTitle: 'Un mensaje de {name}', signalOk: 'OK',
    preTitle: 'Sobre ti', preHint: 'Toma unos 2 minutos.',
    age: 'Edad', gender: 'Género', genderOpts: ['Mujer', 'Hombre', 'No binario', 'Otro', 'Prefiero no decir'], living: '¿Con quién vives?', livingOpts: ['Solo/a', 'Con roomies', 'Con familia', 'Con pareja'],
    pets: '¿Tienes mascota?', yes: 'Sí', no: 'No',
    plantsNow: '¿Cuántas plantas cuidas ahora?', plantsOpts: ['0', '1–2', '3 o más'],
    peaceBefore: '¿Has cuidado una peace lily antes?',
    likePlants: 'Me gustan las plantas', likeGames: 'Me gustan los juegos donde cuidas a un personaje (Tamagotchi, Animal Crossing…)', neverPlayed: 'Nunca he jugado',
    disagree: 'Totalmente en desacuerdo', agree: 'Totalmente de acuerdo',
    iosTitle: '¿Qué tan cerca te sientes de tu planta?', iosHint: 'Cada dibujo tiene dos círculos: uno eres tú y el otro es tu planta. Entre más se encimen, más cerca te sientes de ella. Elige el dibujo que mejor lo describa.', me: 'Yo', plant: 'Planta', plantShort: 'Planta', iosFar: '1 = nada cerca', iosClose: '7 = muy cerca',
    godTitle: '¿Cómo te parece tu planta en este momento?', godHint: 'Elige un punto entre cada par de palabras.',
    god: [['Muerta', 'Viva'], ['Estancada', 'Animada'], ['Mecánica', 'Orgánica'], ['Artificial', 'Real'], ['Inerte', 'Interactiva'], ['Apática', 'Receptiva']],
    scheduleTitle: 'Tu día', scheduleHint: 'Así tu planta descansa cuando tú descansas, y solo te habla cuando estás.',
    wake: 'Normalmente me despierto a las', leave: 'Normalmente salgo de casa a las', home: 'Normalmente llego a casa a las', sleep: 'Normalmente me duermo a las',
    placeTitle: 'Encuéntrale un lugar a tu planta', placeHint: 'Pon la planta donde va a vivir estos dos días (con luz, pero sin sol directo). Luego tómale una foto de cerca solo a la planta, que llene casi toda la foto.', placeLow: 'Casi no se ve la planta. Intenta una foto más de cerca, donde las hojas llenen la imagen.',
    takePhoto: 'Tomar foto', retake: 'Repetir', photoOk: '¡Listo!',
    seedTitle: 'Tu semilla está despertando', seedHint: 'La semilla está conociendo a tu planta y su lugar. Mientras tanto, por favor no la riegues ni la muevas. Puedes cerrar la app.',
    seedLeft: 'faltan unas {t}', seedTap: 'Toca la semilla', hatchTitle: '¡Tu planta brotó!', hatchHint: 'Esta es su personalidad. Ponle un nombre.',
    namePh: 'Nombre', nameBtn: 'Conoce a tu planta',
    tabHome: 'Inicio', tabProfile: 'Perfil',
    evidence: 'Tierra: {soil} · Luz: {light} · Hojas: {leaves} · Última foto: {photo}',
    soil: { dry: 'seca', low: 'algo seca', ok: 'bien', wet: 'mojada' }, lightW: { low: 'poca', mid: 'bien', high: 'mucha' }, leavesW: { up: 'arriba', down: 'caídas' },
    never: 'nunca', ago: 'hace {t}', min: 'min', h: 'h', d: 'd',
    tapHint: 'Toca a {name} para hablar',
    careTitle: 'Cuéntale a {name} qué hiciste',
    sensedConfirm: '¡Sí! Ya lo había sentido 💧', careWater: 'La regué', careMist: 'La rocié', careWipe: 'Le limpié las hojas', careLight: 'La moví · foto',
    careNote: 'Los sensores no son muy precisos, así que contarle a tu planta (y mandarle fotos) le ayuda a entenderte.',
    photoSend: 'Enviar foto', photoWhy: 'Tómale una foto a la planta en su nuevo lugar.',
    finalBanner: 'El estudio está terminando. Por favor contesta las últimas preguntas.', finalBtn: 'Contestar',
    finalTitle: 'Últimas preguntas', thanks: '¡Gracias! Puedes seguir usando la app, pero el estudio terminó.',
    attrTitle: '¿Quién decidía lo que hacía la mascota?', attrHint: 'Reparte 100 puntos entre los tres. Total: {n}/100',
    attr: ['La planta', 'Yo', 'El azar'],
    susTitle: 'Sobre la app',
    sus: ['Creo que me gustaría usar esta app con frecuencia.', 'Encontré la app innecesariamente compleja.', 'Pensé que la app era fácil de usar.', 'Creo que necesitaría ayuda de una persona con conocimientos técnicos para usar esta app.', 'Encontré que las funciones de la app estaban bien integradas.', 'Pensé que había demasiadas inconsistencias en la app.', 'Imagino que la mayoría de las personas aprendería a usar esta app muy rápido.', 'Encontré la app muy engorrosa de usar.', 'Me sentí muy seguro/a usando la app.', 'Necesité aprender muchas cosas antes de poder usar esta app.'],
    comment: '¿Algo más que quieras contarnos? (opcional)',
    profileAbout: 'Personalidad', diary: 'Nuestra historia', guide: 'Cómo cuidar a {name}', settings: 'Ajustes', study: 'Sobre el estudio',
    guideBody: ['Riégala cuando los primeros 2–3 cm de tierra estén secos, normalmente una vez por semana.', 'Luz brillante e indirecta. El sol directo le quema las hojas.', 'Hojas caídas con tierra seca = sed. Hojas caídas con tierra mojada = demasiada agua: déjala secar.', 'Rocía sus hojas de vez en cuando y límpiales el polvo para que respiren.', 'Es tóxica si se muerde: lejos de mascotas y niños pequeños.'],
    language: 'Idioma', mySchedule: 'Mi horario', studyBody: 'Proyecto de una clase de HCI en Simon Fraser University. ¿Dudas? Escríbele a la investigadora que te dio la planta.',
    poles: ['Ansiosa', 'Expresiva', 'Paciente', 'Reservada'],
    days: '{n} días de convivencia', day1: '1 día de convivencia', diaryEmpty: 'Todavía nada. Su historia empieza ahora.',
    ev: { water: 'Regaste a {name}', mist: 'Rociaste a {name}', wipe: 'Limpiaste las hojas de {name}', light: 'Moviste a {name} y mandaste una foto', hatch: '{name} brotó', photo: 'Foto enviada' },
    tooSoon: { water: 'Regar a {name} tan seguido puede hacerle daño. Deja que tome el agua primero.', mist: 'Rociar a {name} tan seguido puede causarle hongos. Deja que sus hojas se sequen.', wipe: 'Las hojas de {name} ya están limpias. Limpiarlas de más puede lastimarlas.', light: 'Mover a {name} tan seguido la estresa. Deja que se acostumbre a su lugar.' },
    demo: 'Modo demo: los datos se quedan en este navegador.', missingCode: 'Este link no tiene código de participante. Pídele tu link a la investigadora.'
  }
};

export const ACTIVITY = {
  en: { content: 'Swaying gently', playful: 'Humming a little tune', thirsty: 'Parched · leaves curling', sippy: 'Leaves a bit tired · would like a drink', grumpy: 'Sulking, back turned', tired: 'Looking for the light', recovering: 'Recovering · dreaming of standing tall', soggy: 'Too much water · needs to dry out', cozy: 'Cozy after sunset', sleepy: 'Getting sleepy', asleep: 'Asleep' },
  es: { content: 'Meciéndose tranquila', playful: 'Tarareando una cancioncita', thirsty: 'Reseca · se le enroscan las hojas', sippy: 'Hojas algo cansadas · se le antoja agua', grumpy: 'Enfurruñada, de espaldas', tired: 'Buscando la luz', recovering: 'Recuperándose · sueña con estar erguida', soggy: 'Demasiada agua · necesita secarse', cozy: 'Calientita después del atardecer', sleepy: 'Le está dando sueño', asleep: 'Dormida' }
};
export const MOODNAME = {
  en: { content: 'Content', playful: 'Playful', thirsty: 'Parched', sippy: 'A bit thirsty', grumpy: 'Grumpy', tired: 'Tired', recovering: 'Recovering', soggy: 'Soggy', cozy: 'Cozy', sleepy: 'Sleepy', asleep: 'Asleep' },
  es: { content: 'Contenta', playful: 'Juguetona', thirsty: 'Reseca', sippy: 'Con un poco de sed', grumpy: 'Gruñona', tired: 'Cansada', recovering: 'Recuperándose', soggy: 'Empapada', cozy: 'Calientita', sleepy: 'Con sueño', asleep: 'Dormida' }
};
export const ARCH_DESC = {
  en: { drama: 'Fast drinker · Expressive. Like many peace lilies, she shows it when she\'s thirsty.', steady: 'Fast drinker · Reserved. Likes things on time, without fuss.', dreamer: 'Slow drinker · Expressive. Unhurried, sensitive, often lost in thought.', stoic: 'Slow drinker · Reserved. Saves her water and keeps it to herself.' },
  es: { drama: 'Bebe rápido · Expresiva. Como muchas peace lilies, se le nota cuando tiene sed.', steady: 'Bebe rápido · Reservada. Le gusta que todo pase a su hora, sin escándalo.', dreamer: 'Bebe despacio · Expresiva. Sin prisa, sensible, se pierde en sus pensamientos.', stoic: 'Bebe despacio · Reservada. Ahorra su agua y se guarda lo que siente.' }
};
export const ARCH_NAME = { es: { drama: 'Drama Lily', steady: 'Steady Drinker', dreamer: 'Dreamer', stoic: 'Stoic' }, en: { drama: 'Drama Lily', steady: 'Steady Drinker', dreamer: 'Dreamer', stoic: 'Stoic' } };

// ---------- pet lines: LINES[lang][archetype][key] -> array
export const LINES = {
 "en": {
  "drama": {
   "tap": {
    "content": [
     "Life is GOOD today!",
     "Look at me, thriving!"
    ],
    "playful": [
     "La la la!",
     "I wish you were like this every day"
    ],
    "thirsty": [
     "I'm WILTING over here!",
     "Water… or I'll faint. Dramatically."
    ],
    "grumpy": [
     "Hmph. Don't talk to me.",
     "I'm NOT speaking to you."
    ],
    "tired": [
     "It's so dark… I can't go on…",
     "Light! Please! Any light!"
    ],
    "recovering": [
     "I'm coming back to life!",
     "Give me a moment, I'm recovering!"
    ],
    "soggy": [
     "I'm DROWNING!",
     "No more water, I beg you!"
    ],
    "cozy": [
     "Ahh, cozy evening vibes.",
     "Cuddle me a little"
    ],
    "sleepy": [
     "So… sleepy…",
     "Five more minutes…"
    ],
    "asleep": [
     "Zzz… *dramatic snore*"
    ],
    "sippy": [
     "I'm a LITTLE thirsty… just saying.",
     "A sip would be divine right now."
    ]
   },
   "water_accept": [
    "FINALLY! You saved me!!",
    "Water! I live again!"
   ],
   "water_noneed": [
    "I wasn't thirsty… but how sweet!"
   ],
   "water_refuse": [
    "Are you trying to DROWN me?!"
   ],
   "mist_accept": [
    "A spa day! I deserve this."
   ],
   "mist_refuse": [
    "More water?! I'm already soaked!"
   ],
   "wipe_refuse": [
    "Don't TOUCH me right now!"
   ],
   "wipe_accept": [
    "I'm sparkling!"
   ],
   "light_dim": [
    "Still SO dark here!"
   ],
   "light_ok": [
    "Ahh, the light! I'm glowing!"
   ],
   "light_bright": [
    "Too bright! My leaves are burning!"
   ],
   "sleepy": [
    "Mmh… tell me tomorrow…"
   ],
   "again": [
    "AGAIN?! Give me a moment!"
   ],
   "hatch": [
    "Hiii!"
   ],
   "touch": [
    "Hee, that tickles!",
    "Yes! More love, please!",
    "You touched me! How exciting!"
   ],
   "touch_sleepy": [
    "Mmh… who's there?… zzz"
   ],
   "touch_grumpy": [
    "Don't touch me right now!",
    "NOT now, I'm grumpy!"
   ],
   "water_sensed": [
    "I felt the water! Thank you, thank you!"
   ]
  },
  "steady": {
   "tap": {
    "content": [
     "All good. Right on schedule.",
     "Everything in order."
    ],
    "playful": [
     "Nice day. Feeling good.",
     "Good light, good mood."
    ],
    "thirsty": [
     "It's water time, please.",
     "Soil is dry. Water when you can."
    ],
    "grumpy": [
     "We're late on water.",
     "This is not the schedule."
    ],
    "tired": [
     "Light is low. Could you move me?",
     "A bit dim here."
    ],
    "recovering": [
     "Thanks. Recovering as planned.",
     "Getting back on track."
    ],
    "soggy": [
     "Too much water. Let me dry out.",
     "Please skip the next watering."
    ],
    "cozy": [
     "Evening routine. Very nice.",
     "Winding down now."
    ],
    "sleepy": [
     "Bedtime soon.",
     "Almost time to rest."
    ],
    "asleep": [
     "Zzz."
    ],
    "sippy": [
     "I'll need water soon.",
     "Not urgent, but water would be nice."
    ]
   },
   "water_accept": [
    "Right on time. Thank you."
   ],
   "water_noneed": [
    "Thanks, but I wasn't due yet."
   ],
   "water_refuse": [
    "That's not our schedule. You'll drown me."
   ],
   "mist_accept": [
    "A nice mist. Thank you."
   ],
   "mist_refuse": [
    "No mist now, please. Too wet."
   ],
   "wipe_refuse": [
    "Not now, please. Later."
   ],
   "wipe_accept": [
    "Clean leaves. Much better."
   ],
   "light_dim": [
    "Still a bit dim."
   ],
   "light_ok": [
    "Good spot. Thanks."
   ],
   "light_bright": [
    "A little too much sun here."
   ],
   "sleepy": [
    "Noted. Let's talk tomorrow."
   ],
   "again": [
    "We just did that. Let's wait."
   ],
   "hatch": [
    "Hello. Nice to meet you."
   ],
   "touch": [
    "Hi. That feels nice.",
    "Thanks for stopping by."
   ],
   "touch_sleepy": [
    "Mm… let's talk tomorrow."
   ],
   "touch_grumpy": [
    "Not right now, please."
   ],
   "water_sensed": [
    "I felt the water. Thanks."
   ]
  },
  "dreamer": {
   "tap": {
    "content": [
     "I was thinking about clouds…",
     "Do you ever just… sway?"
    ],
    "playful": [
     "lalala…",
     "Today feels light and floaty."
    ],
    "thirsty": [
     "I dreamt of rain… is it real?",
     "My leaves feel so heavy…"
    ],
    "grumpy": [
     "…I'd rather be alone right now.",
     "Leave me with my thoughts."
    ],
    "tired": [
     "Everything is so dim and slow…",
     "I miss the sun a little."
    ],
    "recovering": [
     "I dreamt I was standing tall…",
     "Slowly… slowly…"
    ],
    "soggy": [
     "I feel like I'm sinking…",
     "Too much rain in my dream."
    ],
    "cozy": [
     "The evening light is so soft…",
     "Such a quiet evening."
    ],
    "sleepy": [
     "My dreams are calling…",
     "Soon I'll be dreaming…"
    ],
    "asleep": [
     "…dreaming of sunlight…"
    ],
    "sippy": [
     "I keep dreaming of a little rain…",
     "Is that water I'm thinking about?"
    ]
   },
   "water_accept": [
    "Oh… rain at last…"
   ],
   "water_noneed": [
    "Thank you… though I wasn't thirsty yet."
   ],
   "water_refuse": [
    "Please… you'll drown me…"
   ],
   "mist_accept": [
    "Like morning fog… lovely."
   ],
   "mist_refuse": [
    "Not now… you'll drown me…"
   ],
   "wipe_refuse": [
    "…please, leave my leaves alone…"
   ],
   "wipe_accept": [
    "My leaves feel new…"
   ],
   "light_dim": [
    "Still a little dim here…"
   ],
   "light_ok": [
    "The light feels like a warm thought."
   ],
   "light_bright": [
    "It's too bright… my leaves are burning…"
   ],
   "sleepy": [
    "Tell me in my dreams…"
   ],
   "again": [
    "Again…? I'm still feeling the last one…"
   ],
   "hatch": [
    "Oh… hello… was I dreaming?"
   ],
   "touch": [
    "That touch felt like a little sunbeam…",
    "Mmm… how lovely…"
   ],
   "touch_sleepy": [
    "I was dreaming of you… zzz"
   ],
   "touch_grumpy": [
    "Not in the mood today… give me a moment."
   ],
   "water_sensed": [
    "I can feel the water reaching my roots…"
   ]
  },
  "stoic": {
   "tap": {
    "content": [
     "Fine.",
     "All good."
    ],
    "playful": [
     "…That was fun. Probably.",
     "Acceptable day."
    ],
    "thirsty": [
     "Soil: dry. Noted.",
     "Water would be useful."
    ],
    "grumpy": [
     "No.",
     "Not now."
    ],
    "tired": [
     "Dim.",
     "Light: low."
    ],
    "recovering": [
     "Recovering.",
     "Working on it."
    ],
    "soggy": [
     "Too wet.",
     "Stop watering."
    ],
    "cozy": [
     "Evening. Fine.",
     "Quiet."
    ],
    "sleepy": [
     "Sleep soon.",
     "Tired."
    ],
    "asleep": [
     "Zzz."
    ],
    "sippy": [
     "Soil: drying.",
     "Water soon."
    ]
   },
   "water_accept": [
    "Acceptable."
   ],
   "water_noneed": [
    "Not needed. Thanks."
   ],
   "water_refuse": [
    "No."
   ],
   "mist_accept": [
    "Fine."
   ],
   "mist_refuse": [
    "Soaked."
   ],
   "wipe_refuse": [
    "No."
   ],
   "wipe_accept": [
    "Clean. Good."
   ],
   "light_dim": [
    "Still dim."
   ],
   "light_ok": [
    "Better."
   ],
   "light_bright": [
    "Too bright."
   ],
   "sleepy": [
    "Tomorrow."
   ],
   "again": [
    "Leave me alone."
   ],
   "hatch": [
    "Hello."
   ],
   "touch": [
    "Contact: received.",
    "Leaf: touched. Good."
   ],
   "touch_sleepy": [
    "Mode: asleep."
   ],
   "touch_grumpy": [
    "Contact: not now."
   ],
   "water_sensed": [
    "Water: detected."
   ]
  }
 },
 "es": {
  "drama": {
   "tap": {
    "content": [
     "¡La vida es BELLA hoy!",
     "¡Mírame, estoy radiante!"
    ],
    "playful": [
     "¡La la la!",
     "Ojalá y así fueras todos los días"
    ],
    "thirsty": [
     "¡Me estoy MARCHITANDO!",
     "Agua… o me desmayo. Dramáticamente."
    ],
    "grumpy": [
     "Hmph. No me hables.",
     "NO te estoy hablando."
    ],
    "tired": [
     "Está tan oscuro… ya no puedo…",
     "¡Luz! ¡Por favor! ¡La que sea!"
    ],
    "recovering": [
     "¡Estoy volviendo a la vida!",
     "¡Dame un momento, me estoy recuperando!"
    ],
    "soggy": [
     "¡Me estoy AHOGANDO!",
     "¡Ya no más agua, te lo ruego!"
    ],
    "cozy": [
     "Ahh, qué noche tan acogedora.",
     "Hazme cariñitos"
    ],
    "sleepy": [
     "Qué… sueño…",
     "Cinco minutitos más…"
    ],
    "asleep": [
     "Zzz… *ronquido dramático*"
    ],
    "sippy": [
     "Tengo un POQUITO de sed… nomás digo.",
     "Un sorbito me caería divino."
    ]
   },
   "water_accept": [
    "¡POR FIN! ¡¡Me salvaste!!",
    "¡Agua! ¡Vuelvo a vivir!"
   ],
   "water_noneed": [
    "No tenía sed… ¡pero qué lindo!"
   ],
   "water_refuse": [
    "¡¿Me quieres AHOGAR?!"
   ],
   "mist_accept": [
    "¡Día de spa! Me lo merezco."
   ],
   "mist_refuse": [
    "¡¿Más agua?! ¡Ya estoy empapada!"
   ],
   "wipe_refuse": [
    "¡NO me toques ahorita!"
   ],
   "wipe_accept": [
    "¡Estoy brillando!"
   ],
   "light_dim": [
    "¡Sigue TAN oscuro aquí!"
   ],
   "light_ok": [
    "¡Ahh, la luz! ¡Estoy brillando!"
   ],
   "light_bright": [
    "¡Demasiado sol! ¡Me quemo!"
   ],
   "sleepy": [
    "Mmh… mañana me cuentas…"
   ],
   "again": [
    "¡¿OTRA VEZ?! ¡Dame un momento!"
   ],
   "hatch": [
    "¡Holis!"
   ],
   "touch": [
    "¡Ay, me haces cosquillas!",
    "¡Eso! ¡Más cariño, por favor!",
    "¡Me tocaste! ¡Qué emoción!"
   ],
   "touch_sleepy": [
    "Mmh… ¿quién anda ahí?… zzz"
   ],
   "touch_grumpy": [
    "¡No me toques ahorita!",
    "¡Ahora NO, estoy de malas!"
   ],
   "water_sensed": [
    "¡Sentí el agua! ¡Gracias, gracias!"
   ]
  },
  "steady": {
   "tap": {
    "content": [
     "Todo bien. Según lo planeado.",
     "Todo en orden."
    ],
    "playful": [
     "Buen día. Me siento bien.",
     "Buena luz, buen ánimo."
    ],
    "thirsty": [
     "Ya es hora del agua, por favor.",
     "La tierra está seca. Riégame cuando puedas."
    ],
    "grumpy": [
     "Vamos tarde con el agua.",
     "Ese no es el horario."
    ],
    "tired": [
     "Hay poca luz. ¿Me mueves?",
     "Está un poco oscuro aquí."
    ],
    "recovering": [
     "Gracias. Me recupero según lo previsto.",
     "Volviendo a la normalidad."
    ],
    "soggy": [
     "Demasiada agua. Déjame secar.",
     "Sáltate el próximo riego, por favor."
    ],
    "cozy": [
     "Rutina de la noche. Muy bien.",
     "Ya me estoy relajando."
    ],
    "sleepy": [
     "Ya casi es hora de dormir.",
     "Pronto a descansar."
    ],
    "asleep": [
     "Zzz."
    ],
    "sippy": [
     "Pronto voy a necesitar agua.",
     "No es urgente, pero agua me vendría bien."
    ]
   },
   "water_accept": [
    "Justo a tiempo. Gracias."
   ],
   "water_noneed": [
    "Gracias, pero todavía no me tocaba."
   ],
   "water_refuse": [
    "Ese no es el horario. Me vas a ahogar."
   ],
   "mist_accept": [
    "Qué buena rociada. Gracias."
   ],
   "mist_refuse": [
    "Ahora no, por favor. Estoy muy mojada."
   ],
   "wipe_refuse": [
    "Ahora no, por favor. Luego."
   ],
   "wipe_accept": [
    "Hojas limpias. Mucho mejor."
   ],
   "light_dim": [
    "Todavía está un poco oscuro."
   ],
   "light_ok": [
    "Buen lugar. Gracias."
   ],
   "light_bright": [
    "Aquí hay demasiado sol."
   ],
   "sleepy": [
    "Anotado. Mañana hablamos."
   ],
   "again": [
    "Acabamos de hacer eso. Esperemos."
   ],
   "hatch": [
    "Hola. Mucho gusto."
   ],
   "touch": [
    "Hola. Se siente bien.",
    "Gracias por la visita."
   ],
   "touch_sleepy": [
    "Mm… mañana platicamos."
   ],
   "touch_grumpy": [
    "Ahorita no, por favor."
   ],
   "water_sensed": [
    "Ya sentí el agua. Gracias."
   ]
  },
  "dreamer": {
   "tap": {
    "content": [
     "Estaba pensando en las nubes…",
     "¿Alguna vez solo… te meces?"
    ],
    "playful": [
     "lalala…",
     "Hoy me siento ligera y flotando."
    ],
    "thirsty": [
     "Soñé con lluvia… ¿será real?",
     "Mis hojas se sienten tan pesadas…"
    ],
    "grumpy": [
     "…prefiero estar sola ahorita.",
     "Déjame con mis pensamientos."
    ],
    "tired": [
     "Todo está tan oscuro y lento…",
     "Extraño un poquito el sol."
    ],
    "recovering": [
     "Soñé que estaba erguida…",
     "Poco a poco…"
    ],
    "soggy": [
     "Siento que me hundo…",
     "Demasiada lluvia en mi sueño."
    ],
    "cozy": [
     "La luz de la tarde es tan suave…",
     "Qué noche tan tranquila."
    ],
    "sleepy": [
     "Mis sueños me llaman…",
     "Pronto voy a soñar…"
    ],
    "asleep": [
     "…soñando con el sol…"
    ],
    "sippy": [
     "Sueño con una lluviecita…",
     "¿Será agua eso en lo que pienso?"
    ]
   },
   "water_accept": [
    "Oh… por fin lluvia…"
   ],
   "water_noneed": [
    "Gracias… aunque todavía no tenía sed."
   ],
   "water_refuse": [
    "Por favor… me vas a ahogar…"
   ],
   "mist_accept": [
    "Como neblina de la mañana… qué lindo."
   ],
   "mist_refuse": [
    "Ahora no… me vas a ahogar…"
   ],
   "wipe_refuse": [
    "…por favor, deja mis hojas en paz…"
   ],
   "wipe_accept": [
    "Mis hojas se sienten nuevas…"
   ],
   "light_dim": [
    "Todavía está un poco oscuro…"
   ],
   "light_ok": [
    "La luz se siente como un pensamiento cálido."
   ],
   "light_bright": [
    "Hay demasiada luz… me quema…"
   ],
   "sleepy": [
    "Cuéntamelo en mis sueños…"
   ],
   "again": [
    "¿Otra vez…? Todavía siento la anterior…"
   ],
   "hatch": [
    "Oh… hola… ¿estaba soñando?"
   ],
   "touch": [
    "Ese toque se sintió como un rayito de sol…",
    "Mmm… qué bonito…"
   ],
   "touch_sleepy": [
    "Estaba soñando contigo… zzz"
   ],
   "touch_grumpy": [
    "Hoy no tengo ganas… déjame un ratito."
   ],
   "water_sensed": [
    "Siento el agua llegar a mis raíces…"
   ]
  },
  "stoic": {
   "tap": {
    "content": [
     "Bien.",
     "Todo bien."
    ],
    "playful": [
     "…Eso fue divertido. Creo.",
     "Día aceptable."
    ],
    "thirsty": [
     "Tierra: seca. Anotado.",
     "El agua sería útil."
    ],
    "grumpy": [
     "No.",
     "Ahora no."
    ],
    "tired": [
     "Oscuro.",
     "Luz: poca."
    ],
    "recovering": [
     "Recuperándome.",
     "En eso estoy."
    ],
    "soggy": [
     "Muy mojada.",
     "Deja de regar."
    ],
    "cozy": [
     "Noche. Bien.",
     "Tranquila."
    ],
    "sleepy": [
     "Pronto a dormir.",
     "Cansada."
    ],
    "asleep": [
     "Zzz."
    ],
    "sippy": [
     "Tierra: secándose.",
     "Agua pronto."
    ]
   },
   "water_accept": [
    "Aceptable."
   ],
   "water_noneed": [
    "No hacía falta. Gracias."
   ],
   "water_refuse": [
    "No."
   ],
   "mist_accept": [
    "Bien."
   ],
   "mist_refuse": [
    "Empapada."
   ],
   "wipe_refuse": [
    "No."
   ],
   "wipe_accept": [
    "Limpia. Bien."
   ],
   "light_dim": [
    "Sigue oscuro."
   ],
   "light_ok": [
    "Mejor."
   ],
   "light_bright": [
    "Demasiada luz."
   ],
   "sleepy": [
    "Mañana."
   ],
   "again": [
    "Déjame en paz."
   ],
   "hatch": [
    "Hola."
   ],
   "touch": [
    "Contacto: recibido.",
    "Hoja: tocada. Bien."
   ],
   "touch_sleepy": [
    "Modo: dormida."
   ],
   "touch_grumpy": [
    "Contacto: no ahora."
   ],
   "water_sensed": [
    "Agua: detectada."
   ]
  }
 }
};;

// Notifications the wizard can send: same trigger for everyone, tone by personality
export const NUDGES = {
  en: { water: { drama: 'I\'m WILTING! Water, please!', steady: 'It\'s water time, please.', dreamer: 'I dreamt of rain… could you water me?', stoic: 'Soil: dry.' },
        light: { drama: 'It\'s SO dark! Move me to the light!', steady: 'Light is low. Could you move me?', dreamer: 'I miss the sun a little…', stoic: 'Light: low.' },
        dry:   { drama: 'I\'m drowning! No more water!', steady: 'Too much water. Please skip watering.', dreamer: 'I feel like I\'m sinking… let me dry.', stoic: 'Too wet. Stop watering.' },
        photo: { drama: 'Send me a photo, I want to see myself!', steady: 'Could you send a photo of me?', dreamer: 'Could you show me how I look today?', stoic: 'Photo, please.' },
        retake: { drama: 'That photo is NOT my best side! Another one, please!', steady: 'I couldn\'t see myself well. Another photo, please.', dreamer: 'The photo came out blurry, like a dream… try again?', stoic: 'Photo unclear. Retake.' },
        wipe: { drama: 'My leaves are SO dusty! Wipe them, please!', steady: 'My leaves are dusty. Could you wipe them?', dreamer: 'My leaves feel dusty… could you wipe them?', stoic: 'Leaves: dusty.' },
        shade: { drama: 'I\'m BURNING! Get me out of the sun!', steady: 'Too much sun here. Please move me a bit away.', dreamer: 'The sun is too strong for me… a little shade?', stoic: 'Light: too strong. Move.' },
        mist:  { drama: 'My leaves are so DRY! Mist me, please!', steady: 'A little mist would help my leaves.', dreamer: 'I\'d love some light rain on my leaves…', stoic: 'Leaves: dry. Mist.' },
        sippy: { drama: 'I\'m getting thirsty… don\'t make me wilt!', steady: 'I\'ll need water soon.', dreamer: 'I keep thinking about water…', stoic: 'Soil: drying.' } },
  es: { water: { drama: '¡Me MARCHITO! ¡Agua, por favor!', steady: 'Ya es hora del agua, por favor.', dreamer: 'Soñé con lluvia… ¿me riegas?', stoic: 'Tierra: seca.' },
        light: { drama: '¡Está TAN oscuro! ¡Llévame a la luz!', steady: 'Hay poca luz. ¿Me mueves?', dreamer: 'Extraño un poquito el sol…', stoic: 'Luz: poca.' },
        dry:   { drama: '¡Me ahogo! ¡Ya no más agua!', steady: 'Demasiada agua. Sáltate el riego, por favor.', dreamer: 'Siento que me hundo… déjame secar.', stoic: 'Muy mojada. No riegues.' },
        photo: { drama: '¡Mándame una foto, quiero verme!', steady: '¿Me mandas una foto?', dreamer: '¿Me enseñas cómo me veo hoy?', stoic: 'Foto, por favor.' },
        retake: { drama: '¡Esa foto NO es mi mejor ángulo! ¡Otra, por favor!', steady: 'No me alcancé a ver bien. Otra foto, por favor.', dreamer: 'La foto salió borrosa, como un sueño… ¿otra?', stoic: 'Foto poco clara. Repetir.' },
        wipe: { drama: '¡Mis hojas tienen TANTO polvo! ¡Límpiamelas, por favor!', steady: 'Mis hojas tienen polvo. ¿Me las limpias?', dreamer: 'Siento mis hojas empolvadas… ¿me las limpias?', stoic: 'Hojas: polvo.' },
        shade: { drama: '¡Me QUEMO! ¡Sácame del sol!', steady: 'Aquí me da mucho sol. Muéveme un poco, por favor.', dreamer: 'El sol está muy fuerte para mí… ¿un poco de sombra?', stoic: 'Luz: demasiada. Mover.' },
        mist:  { drama: '¡Tengo las hojas TAN secas! ¡Rocíame!', steady: 'Un poco de rocío le haría bien a mis hojas.', dreamer: 'Me encantaría una lluviecita en las hojas…', stoic: 'Hojas: secas. Rociar.' },
        sippy: { drama: 'Me está dando sed… ¡no me dejes marchitar!', steady: 'Pronto voy a necesitar agua.', dreamer: 'No dejo de pensar en agua…', stoic: 'Tierra: secándose.' } }
};

export function fmt(s, vars = {}) { return String(s).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? ''); }
export function line(lang, arch, key, seed = 0, mood) {
  const L = (LINES[lang] || LINES.en)[arch] || LINES.en.drama;
  const arr = key === 'tap' ? L.tap[mood] || L.tap.content : L[key] || [''];
  return arr[Math.abs(seed) % arr.length];
}
