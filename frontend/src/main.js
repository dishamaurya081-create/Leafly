const RAW_API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8000'
const API_BASE_URL = RAW_API_URL.replace(/\/+$/, '')

const parsedThreshold = Number(import.meta.env?.VITE_CONFIDENCE_THRESHOLD)
const CONFIDENCE_THRESHOLD =
  Number.isFinite(parsedThreshold) && parsedThreshold >= 0 && parsedThreshold <= 100
    ? parsedThreshold
    : 60

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE_BYTES = 10 * 1024 * 1024

// Exact ML class ID -> BotaniQu slug mapping (all 15 classes in model order)
export const CLASS_TO_SLUG = {
  monstera: 'monstera',
  snake_plant: 'snake-plant',
  money_plant: 'money-plant',
  peace_lily: 'peace-lily',
  tulsi: 'tulsi',
  aloe_vera: 'aloe-vera',
  neem: 'neem',
  mint: 'mint',
  rose: 'rose',
  hibiscus: 'hibiscus',
  sunflower: 'sunflower',
  marigold: 'marigold',
  mango: 'mango',
  guava: 'guava',
  banyan: 'banyan',
  aparajita: 'aparajita',
  bougainvillea: 'bougainvillea',
  champa: 'champa',
  raat_ki_rani: 'raat-ki-rani',
  kadamba: 'kadamba',
  amla: 'amla',
  pomegranate: 'pomegranate',
  lemon: 'lemon',
  ber: 'ber',
  ashoka: 'ashoka',
  mogra: 'mogra',
  peepal: 'peepal',
  areca: 'areca',
  croton: 'croton',
  coleus: 'coleus',
}

export const PLANTS = {
  monstera: {
    name: 'Monstera',
    species: 'Monstera deliciosa',
    greeting: "Hello! I'm Monstera!",
    about: 'A tropical plant known for its large, beautiful leaves with natural splits and holes.',
    good: [
      'My beautiful leaves make indoor spaces look greener.',
      'My fully ripe fruit is edible.',
      'I provide shelter for small wildlife in my natural habitat.',
    ],
    bad: [
      'My leaves contain crystals that can irritate your mouth.',
      'Chewing my leaves can cause swelling and discomfort.',
      "I'm toxic to cats and dogs.",
    ],
    sun: 'Bright, indirect sunlight.',
    water: 'Water when the top 2 inches of soil become dry.',
    care: 'Keep the plant in well-draining soil and clean its leaves regularly.',
    facts: [
      'Its leaves develop natural holes as they mature.',
      'It is also called the Swiss Cheese Plant.',
      'It grows naturally in tropical forests.',
    ],
  },
  'snake-plant': {
    name: 'Snake Plant',
    species: 'Dracaena trifasciata',
    greeting: "Hello! I'm Snake Plant!",
    about: 'A hardy plant with upright, sword-shaped leaves and attractive green patterns.',
    good: [
      'I make a lovely indoor decorative plant.',
      'I can tolerate relatively low-light conditions.',
      "I'm easy to maintain and care for.",
    ],
    bad: [
      'I contain natural compounds called saponins.',
      'Eating my leaves may cause nausea and vomiting.',
      "I'm toxic to cats and dogs.",
    ],
    sun: 'Indirect sunlight; tolerates low light.',
    water: 'Water when the soil has dried out completely.',
    care: 'Keep it in well-draining soil and avoid overwatering.',
    facts: [
      "It is also called Mother-in-Law's Tongue.",
      'It tolerates low-light conditions.',
      'It stores water in its thick leaves.',
    ],
  },
  'money-plant': {
    name: 'Money Plant',
    species: 'Epipremnum aureum',
    greeting: "Hello! I'm Money Plant!",
    about: 'A popular climbing vine with heart-shaped green leaves, sometimes featuring golden patterns.',
    good: [
      'My heart-shaped leaves brighten indoor spaces.',
      'I grow easily from stem cuttings.',
      'I look beautiful in hanging baskets.',
    ],
    bad: [
      'My leaves contain calcium oxalate crystals.',
      'Chewing me can cause burning in the mouth.',
      "I'm toxic to cats and dogs.",
    ],
    sun: 'Bright, indirect sunlight.',
    water: 'Water when the top layer of soil becomes dry.',
    care: 'Provide support for climbing and trim long vines when necessary.',
    facts: [
      'It is also known as Golden Pothos.',
      'It can grow in water or soil.',
      'It is commonly associated with good luck.',
    ],
  },
  'peace-lily': {
    name: 'Peace Lily',
    species: 'Spathiphyllum wallisii',
    greeting: "Hello! I'm Peace Lily!",
    about: 'An elegant plant with dark green leaves and beautiful white flower-like structures.',
    good: [
      'My white flowers make rooms look beautiful.',
      'I add greenery to indoor spaces.',
      'I can attract attention from nature lovers with my elegant flowers.',
    ],
    bad: [
      'I contain crystals that can irritate your mouth.',
      'Chewing me can cause swelling and burning.',
      "I'm toxic to cats and dogs.",
    ],
    sun: 'Low to medium indirect sunlight.',
    water: 'Water when the top layer of soil starts drying.',
    care: 'Maintain slightly moist soil and remove damaged leaves.',
    facts: [
      'Its white structure is called a spathe.',
      'It grows well in shaded environments.',
      'It may droop when it needs water.',
    ],
  },
  tulsi: {
    name: 'Tulsi',
    species: 'Ocimum tenuiflorum',
    greeting: "Namaste! I'm Tulsi!",
    about: 'A fragrant medicinal herb widely grown in Indian households.',
    good: [
      'My leaves are traditionally used in herbal preparations.',
      'My aromatic leaves are used to prepare herbal tea.',
      'I contain plant compounds studied for antioxidant properties.',
    ],
    bad: [
      'I may cause digestive discomfort in some people.',
      'My medicinal preparations may affect blood sugar.',
      'My concentrated supplements may be unsuitable during pregnancy.',
    ],
    sun: 'At least 4–6 hours of sunlight.',
    water: 'Water when the upper soil begins to dry.',
    care: 'Prune regularly and grow in well-draining soil.',
    facts: [
      'It is also called Holy Basil.',
      'It is traditionally important in Indian households.',
      'Its leaves have a distinctive aroma.',
    ],
  },
  'aloe-vera': {
    name: 'Aloe Vera',
    species: 'Aloe vera',
    greeting: "Hello! I'm Aloe Vera!",
    about: 'A succulent plant with thick, fleshy leaves containing a clear gel.',
    good: [
      'My inner gel is commonly used in skincare products.',
      'I help moisturise skin when used in suitable preparations.',
      "I've traditionally been used in preparations for minor skin irritation.",
    ],
    bad: [
      'My yellow latex can cause stomach cramps.',
      'Eating my latex may cause severe diarrhoea.',
      'Some oral aloe products have been associated with liver injury.',
    ],
    sun: 'Bright sunlight or bright indirect light.',
    water: 'Water only after the soil has dried completely.',
    care: 'Use sandy, well-draining soil and avoid excessive moisture.',
    facts: [
      'Its leaves store water.',
      'The clear leaf gel is widely used in skincare products.',
      'It is adapted to dry environments.',
    ],
  },
  neem: {
    name: 'Neem',
    species: 'Azadirachta indica',
    greeting: "Hello! I'm Neem!",
    about: 'A fast-growing evergreen tree known for its compound leaves and traditional uses.',
    good: [
      'My leaves have traditional uses in herbal preparations.',
      'My extracts are used in certain pest-control products.',
      'My twigs have traditionally been used for cleaning teeth.',
    ],
    bad: [
      'Swallowing my oil can cause serious poisoning.',
      'My oil may irritate sensitive skin.',
      'Medicinal neem products require caution during pregnancy.',
    ],
    sun: 'Full sunlight.',
    water: 'Water regularly while young; established trees tolerate dry conditions.',
    care: 'Grow in well-draining soil and provide sufficient space.',
    facts: [
      'Neem is native to the Indian subcontinent.',
      'Its leaves have a bitter taste.',
      'Different parts of the tree are traditionally used.',
    ],
  },
  mint: {
    name: 'Mint',
    species: 'Mentha spicata',
    greeting: "Hello! I'm Mint!",
    about: 'An aromatic herb with fresh-smelling green leaves and a spreading growth habit.',
    good: [
      'My leaves add refreshing flavour to food and drinks.',
      'My fresh aroma makes me popular in kitchens.',
      'Peppermint preparations have traditional uses for digestive discomfort.',
    ],
    bad: [
      'I may worsen acid reflux in some people.',
      'My concentrated oils can irritate your skin.',
      'I may cause allergic reactions in sensitive people.',
    ],
    sun: 'Partial sunlight to full sunlight.',
    water: 'Keep the soil consistently moist but not waterlogged.',
    care: 'Grow in moist, fertile soil and trim regularly.',
    facts: [
      'Mint spreads quickly through underground stems.',
      'Its leaves have a refreshing aroma.',
      'It is widely used in cooking.',
    ],
  },
  rose: {
    name: 'Rose',
    species: 'Rosa',
    greeting: "Hello! I'm Rose!",
    about: 'A popular flowering plant known for its fragrant flowers and thorny stems.',
    good: [
      'My suitable edible petals can be used in certain foods.',
      'My rose hips contain vitamin C.',
      'My flowers can attract pollinators.',
    ],
    bad: [
      'My thorns can cause painful scratches.',
      'Pesticide-treated petals should not be eaten.',
      'My pollen or fragrance may trigger allergies.',
    ],
    sun: 'Around 6 hours of direct sunlight.',
    water: 'Water deeply when the upper soil begins to dry.',
    care: 'Prune regularly and provide fertile, well-draining soil.',
    facts: [
      'Roses belong to the genus Rosa.',
      'They come in many colours.',
      'Rose hips develop after flowering in some varieties.',
    ],
  },
  hibiscus: {
    name: 'Hibiscus',
    species: 'Hibiscus rosa-sinensis',
    greeting: "Hello! I'm Hibiscus!",
    about: 'A tropical flowering shrub famous for its large, colourful flowers.',
    good: [
      'My colourful flowers brighten gardens.',
      'I can attract visiting pollinators.',
      'Certain hibiscus species are used in teas and food preparations.',
    ],
    bad: [
      'My pollen may trigger allergies.',
      'Pesticide-treated flowers should not be eaten.',
      'Not all my species are suitable for consumption.',
    ],
    sun: 'Full sunlight to partial sunlight.',
    water: 'Water regularly, keeping the soil moderately moist.',
    care: 'Prune occasionally and maintain well-draining soil.',
    facts: [
      'Its flowers can be red, yellow, pink or orange.',
      'It belongs to the mallow family.',
      'Its flowers attract pollinators.',
    ],
  },
  sunflower: {
    name: 'Sunflower',
    species: 'Helianthus annuus',
    greeting: "Hello! I'm Sunflower!",
    about: 'A tall flowering plant with a large flower head and bright yellow ray florets.',
    good: [
      'My seeds contain vitamin E and healthy fats.',
      'My seeds provide plant-based protein.',
      'My flowers provide nectar and pollen for pollinators.',
    ],
    bad: [
      'My seeds can trigger allergies in some people.',
      'Too many salted seeds can increase sodium intake.',
      'My hard seed shells can be a choking hazard for young children.',
    ],
    sun: 'Full sunlight.',
    water: 'Water regularly, especially during active growth.',
    care: 'Grow in fertile soil and provide support to tall varieties.',
    facts: [
      'Its seeds are edible.',
      'Its flower head contains many small flowers.',
      'Mature plants produce seeds used for oil.',
    ],
  },
  marigold: {
    name: 'Marigold',
    species: 'Tagetes',
    greeting: "Hello! I'm Marigold!",
    about: 'A colourful flowering plant commonly grown in gardens and used for decoration.',
    good: [
      'My bright flowers are popular for decorations and festivals.',
      'Some of my varieties attract pollinators.',
      'Certain edible varieties are used as food garnishes.',
    ],
    bad: [
      'My sap may irritate sensitive skin.',
      'Contact with my sap may cause irritation, especially with sunlight exposure.',
      "Don't eat unidentified varieties or pesticide-treated flowers.",
    ],
    sun: 'Full sunlight.',
    water: 'Water when the upper soil starts drying.',
    care: 'Remove faded flowers to encourage further blooming.',
    facts: [
      'Its flowers are commonly yellow and orange.',
      'It is widely used in Indian festivals.',
      'Some varieties have a distinctive fragrance.',
    ],
  },
  mango: {
    name: 'Mango',
    species: 'Mangifera indica',
    greeting: "Hello! I'm Mango!",
    about: 'A tropical evergreen fruit tree famous for producing sweet and juicy mangoes.',
    good: [
      'My fruit provides vitamins A and C.',
      'I contain dietary fibre that supports digestion.',
      'My fruit contains beneficial plant antioxidants.',
    ],
    bad: [
      'My skin and sap may cause allergic reactions.',
      'Some people are allergic to my fruit.',
      'Eating too much of me may cause digestive discomfort.',
    ],
    sun: 'Full sunlight.',
    water: 'Water regularly when young; established trees need less frequent watering.',
    care: 'Provide sufficient growing space and well-draining soil.',
    facts: [
      'Mango is known as the King of Fruits in India.',
      'It belongs to the cashew family.',
      'There are many varieties of mango.',
    ],
  },
  guava: {
    name: 'Guava',
    species: 'Psidium guajava',
    greeting: "Hello! I'm Guava!",
    about: 'A tropical fruit tree producing round or oval fruits with white or pink flesh.',
    good: [
      'My fruit is an excellent source of vitamin C.',
      "I'm rich in dietary fibre.",
      'I provide potassium and other useful nutrients.',
    ],
    bad: [
      'Eating too much of me may cause bloating.',
      'Large amounts may cause digestive discomfort.',
      'I may cause allergic reactions in sensitive people.',
    ],
    sun: 'Full sunlight.',
    water: 'Water regularly during dry periods.',
    care: 'Prune occasionally and maintain well-draining soil.',
    facts: [
      'Guava is rich in vitamin C.',
      'Its fruit contains edible seeds.',
      'It can grow in tropical and subtropical climates.',
    ],
  },
  banyan: {
    name: 'Banyan',
    species: 'Ficus benghalensis',
    greeting: "Hello! I'm Banyan!",
    about: 'A large evergreen tree famous for its spreading branches and aerial roots.',
    good: [
      'My wide branches provide shade.',
      'I offer shelter and nesting places for birds.',
      'I help support biodiversity in my surroundings.',
    ],
    bad: [
      'My milky sap may irritate your skin.',
      'Keep my sap away from your eyes.',
      'My large roots can damage nearby structures if planted too close.',
    ],
    sun: 'Full sunlight.',
    water: 'Water regularly while young; mature trees tolerate some dry periods.',
    care: 'Requires plenty of space and well-draining soil.',
    facts: [
      'It develops aerial roots that grow down from branches.',
      'It can spread across a very large area.',
      'It is the national tree of India.',
    ],
  },
  "aparajita": {"name": "Aparajita (Butterfly Pea)", "species": "Clitoria ternatea", "greeting": "Hello! I'm Aparajita!", "about": "A climbing vine with bright blue flowers.", "good": ["My beautiful blue flowers brighten gardens and balconies.", "My flowers are traditionally used to prepare herbal tea.", "My flowers contain natural plant pigments called anthocyanins."], "bad": ["My flowers may cause allergic reactions in sensitive people.", "Research on the safety of consuming large amounts of my flowers is limited.", "Avoid consuming unidentified or pesticide-treated flowers."], "sun": "Full sunlight.", "water": "Water when the top soil feels dry.", "care": "Give it a support to climb and well-draining soil.", "facts": ["It belongs to the pea family.", "Its flowers can turn purple when lemon juice is added to the tea.", "It grows as a climber."]},
  "bougainvillea": {"name": "Bougainvillea", "species": "Bougainvillea", "greeting": "Hello! I'm Bougainvillea!", "about": "A hardy climber known for its colourful papery bracts.", "good": ["My colourful bracts make gardens and walls look beautiful.", "I can attract pollinators with my small flowers.", "I tolerate hot weather and can grow well in sunny gardens."], "bad": ["My branches have sharp thorns that can scratch your skin.", "My sap may irritate sensitive skin.", "Eating my parts is not recommended because their safety for consumption is not established."], "sun": "Full sunlight.", "water": "Water deeply after the soil dries.", "care": "Prune after flowering and use well-draining soil.", "facts": ["Its colourful parts are bracts, not petals.", "Its true flowers are small.", "It is native to South America."]},
  "champa": {"name": "Champa (Frangipani)", "species": "Plumeria", "greeting": "Hello! I'm Champa!", "about": "A small tree with fragrant flowers and thick branches.", "good": ["My beautiful flowers brighten gardens and surroundings.", "My fragrant flowers are commonly used in decorations.", "I can attract pollinators such as moths."], "bad": ["My milky sap can irritate your skin.", "My sap may cause eye irritation.", "My plant parts should not be eaten."], "sun": "Full sunlight.", "water": "Water when the soil has dried.", "care": "Use well-draining soil and avoid waterlogging.", "facts": ["It is also called Frangipani.", "Its branches contain milky sap.", "Many of its flowers are most fragrant at night."]},
  "raat-ki-rani": {"name": "Raat Ki Rani", "species": "Cestrum nocturnum", "greeting": "Hello! I'm Raat Ki Rani!", "about": "A shrub whose small flowers smell strongly at night.", "good": ["My flowers release a strong fragrance at night.", "I make gardens and outdoor spaces more pleasant.", "My flowering branches are popular in ornamental gardening."], "bad": ["My strong fragrance may trigger headaches in sensitive people.", "My fragrance may worsen respiratory discomfort in some people.", "My berries and other plant parts should not be eaten."], "sun": "Full to partial sunlight.", "water": "Water when the top soil feels dry.", "care": "Prune regularly to keep it bushy.", "facts": ["It is also called Night-blooming Jasmine, though it is not a true jasmine.", "Its flowers open at night.", "It belongs to the nightshade family."]},
  "kadamba": {"name": "Kadamba", "species": "Neolamarckia cadamba", "greeting": "Hello! I'm Kadamba!", "about": "A fast-growing tree with round, fragrant flower heads.", "good": ["My broad canopy provides shade.", "My fragrant flowers attract pollinators.", "I provide shelter for birds and other small wildlife."], "bad": ["My fallen fruits may make pathways slippery.", "My large canopy needs sufficient growing space.", "Avoid consuming my plant parts without verified food-safety information."], "sun": "Full sunlight.", "water": "Water regularly while young.", "care": "Give it plenty of space to grow.", "facts": ["Its flower heads are ball-shaped.", "It grows quickly.", "It has cultural importance in India."]},
  "amla": {"name": "Amla (Indian Gooseberry)", "species": "Phyllanthus emblica", "greeting": "Hello! I'm Amla!", "about": "A small tree with round, sour green fruits.", "good": ["My fruit is rich in vitamin C.", "I provide dietary fibre.", "My fruit contains plant compounds with antioxidant properties."], "bad": ["My sour fruit may irritate sensitive stomachs.", "Eating large quantities may cause digestive discomfort.", "My concentrated preparations may interact with certain medicines."], "sun": "Full sunlight.", "water": "Water regularly while young.", "care": "Use well-draining soil and prune lightly.", "facts": ["It is also called Indian Gooseberry.", "Its leaflets look like tiny feathers.", "Its fruit is used in pickles."]},
  "pomegranate": {"name": "Pomegranate (Anar)", "species": "Punica granatum", "greeting": "Hello! I'm Anar!", "about": "A shrub or small tree with red fruits full of juicy seeds.", "good": ["My juicy seeds provide vitamin C and vitamin K.", "I contain dietary fibre and plant antioxidants.", "My flowers can attract pollinators."], "bad": ["My juice contains natural sugars.", "Eating too much of me may cause digestive discomfort.", "My juice may interact with certain medicines."], "sun": "Full sunlight.", "water": "Water regularly, without waterlogging.", "care": "Prune yearly and use well-draining soil.", "facts": ["Its seed coverings are called arils.", "Its flowers are usually bright orange-red.", "It tolerates dry climates."]},
  "lemon": {"name": "Lemon (Nimbu)", "species": "Citrus limon", "greeting": "Hello! I'm Nimbu!", "about": "A small citrus tree with fragrant leaves and sour fruits.", "good": ["My juice is an excellent source of vitamin C.", "I add refreshing flavour to food and drinks.", "My vitamin C helps your body absorb iron from plant-based foods."], "bad": ["My acidic juice can damage tooth enamel with frequent exposure.", "I may worsen acid reflux in some people.", "My juice can cause skin irritation when followed by sunlight exposure."], "sun": "Full sunlight.", "water": "Water when the top soil dries.", "care": "Feed regularly and use well-draining soil.", "facts": ["Its flowers are fragrant.", "Many varieties have thorns.", "Its leaves smell citrusy when crushed."]},
  "ber": {"name": "Ber (Indian Jujube)", "species": "Ziziphus mauritiana", "greeting": "Hello! I'm Ber!", "about": "A hardy, thorny tree with small sweet-sour fruits.", "good": ["My ripe fruit provides vitamin C.", "I contain dietary fibre.", "My flowers attract visiting pollinators."], "bad": ["My seeds are hard and can be a choking hazard.", "Eating too many fruits may cause digestive discomfort.", "Unripe fruits may taste very sour and irritate sensitive stomachs."], "sun": "Full sunlight.", "water": "Water occasionally once established.", "care": "Prune after fruiting.", "facts": ["It tolerates dry conditions.", "It is also called Indian Jujube.", "Its branches often have thorns."]},
  "ashoka": {"name": "Ashoka", "species": "Saraca asoca", "greeting": "Hello! I'm Ashoka!", "about": "A small evergreen tree with clusters of orange-red flowers.", "good": ["My beautiful flowers make gardens look attractive.", "I provide shade and greenery.", "My flowers can attract pollinators."], "bad": ["My seeds and other plant parts should not be eaten without verified safety information.", "My bark-based traditional preparations should not be self-prescribed.", "My medicinal extracts may have side effects and interactions with medicines."], "sun": "Partial to full sunlight.", "water": "Keep the soil moderately moist.", "care": "Use rich, well-draining soil.", "facts": ["Its young leaves hang downwards.", "Its flowers turn from orange to red.", "It differs from the tall, narrow False Ashoka."]},
  "mogra": {"name": "Mogra (Arabian Jasmine)", "species": "Jasminum sambac", "greeting": "Hello! I'm Mogra!", "about": "A shrub with small, sweet-smelling white flowers.", "good": ["My fragrant white flowers are popular in garlands and decorations.", "My flowers are traditionally used in perfumes and scented oils.", "I attract certain pollinators with my flowers."], "bad": ["My fragrance may trigger headaches in sensitive people.", "My pollen may cause allergic reactions.", "Avoid consuming flowers that have been treated with pesticides."], "sun": "Full to partial sunlight.", "water": "Water when the top soil feels dry.", "care": "Prune after flowering and use well-draining soil.", "facts": ["It is also called Arabian Jasmine.", "Its flowers usually open in the evening.", "It is popular in garlands."]},
  "peepal": {"name": "Peepal", "species": "Ficus religiosa", "greeting": "Hello! I'm Peepal!", "about": "A large, long-living tree with heart-shaped leaves.", "good": ["My broad canopy provides shade.", "I provide shelter and nesting spaces for birds.", "My flowers and fruits support various wildlife species."], "bad": ["My pollen may trigger allergies in sensitive people.", "My roots can damage nearby walls and structures.", "Avoid consuming my leaves, bark or other parts as home remedies without proper safety guidance."], "sun": "Full sunlight.", "water": "Water regularly while young.", "care": "Plant it far from walls and buildings.", "facts": ["Its leaves end in a long, thin tip.", "It is also called the Sacred Fig.", "It belongs to the fig family."]},
  "areca": {"name": "Areca Palm", "species": "Dypsis lutescens", "greeting": "Hello! I'm Areca Palm!", "about": "A palm with slender stems and feathery green leaves.", "good": ["My graceful green leaves make indoor spaces look beautiful.", "I add greenery to homes and offices.", "I'm a popular decorative plant for bright indoor spaces."], "bad": ["My fallen leaves and fruits can create a mess.", "Overwatering can cause my roots to rot.", "I need protection from extreme cold and harsh direct sunlight."], "sun": "Bright, indirect sunlight.", "water": "Water when the top soil feels dry.", "care": "Use well-draining soil and avoid overwatering.", "facts": ["It is also called Butterfly Palm.", "It grows in clumps.", "It is native to Madagascar."]},
  "croton": {"name": "Croton", "species": "Codiaeum variegatum", "greeting": "Hello! I'm Croton!", "about": "A shrub grown for its bright, multicoloured leaves.", "good": ["My colourful leaves brighten gardens and indoor spaces.", "My different leaf shapes and colours make me a popular ornamental plant.", "I add attractive greenery to balconies and landscapes."], "bad": ["My milky sap can irritate your skin.", "Eating my leaves may cause nausea and vomiting.", "I'm toxic to cats and dogs."], "sun": "Bright light.", "water": "Keep the soil slightly moist.", "care": "Keep it warm and use well-draining soil.", "facts": ["Its leaf colours are brighter in good light.", "Its leaves come in many shapes.", "It belongs to the spurge family."]},
  "coleus": {"name": "Coleus", "species": "Coleus scutellarioides", "greeting": "Hello! I'm Coleus!", "about": "A leafy plant with colourful patterned foliage.", "good": ["My colourful leaves make gardens and balconies look beautiful.", "I come in many attractive colour combinations.", "I'm commonly grown in pots, borders and decorative gardens."], "bad": ["My sap may irritate sensitive skin.", "Eating ornamental Coleus varieties may cause stomach discomfort.", "Avoid consuming me unless the variety is specifically identified as edible and safe."], "sun": "Partial sunlight.", "water": "Keep the soil moist but not waterlogged.", "care": "Pinch the tips to keep it bushy.", "facts": ["It belongs to the mint family.", "It grows easily from cuttings.", "Its leaf patterns vary widely."]},
}

const $ = (id) => document.getElementById(id)
const pages = ['home', 'identify', 'explore']
let stream = null
let busy = false
let previewUrl = null
let introTimer = null
let currentPlantSlug = null
let speechState = 'idle'

function stopCamera() {
  if (!stream) return
  stream.getTracks().forEach((t) => t.stop())
  stream = null
  const video = $('video')
  const preview = $('preview')
  const hint = $('hint')
  const cameraBtn = $('camera')
  if (video) video.hidden = true
  if (cameraBtn) cameraBtn.textContent = 'Open Camera'
  if (preview) preview.hidden = !previewUrl
  if (hint) hint.hidden = !!previewUrl
}

function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
  speechState = 'idle'
  updateSpeechButtons()
}

function updateSpeechButtons() {
  const speakBtn = $('speak')
  const pauseBtn = $('pause')
  const stopBtn = $('stop')
  if (!speakBtn || !pauseBtn || !stopBtn) return

  if (speechState === 'playing') {
    speakBtn.textContent = 'Replay'
    pauseBtn.textContent = 'Pause'
    pauseBtn.hidden = false
    stopBtn.disabled = false
  } else if (speechState === 'paused') {
    speakBtn.textContent = 'Replay'
    pauseBtn.textContent = 'Resume'
    pauseBtn.hidden = false
    stopBtn.disabled = false
  } else {
    speakBtn.textContent = 'Play voice'
    pauseBtn.hidden = true
    stopBtn.disabled = true
  }
}

function say(text, error = false) {
  const el = $('status')
  if (!el) return
  el.textContent = text
  el.classList.toggle('error', !!error)
}

function setBusy(on) {
  busy = on
  if ($('choose')) $('choose').disabled = on
  if ($('camera')) $('camera').disabled = on
}

function showPlant(slug, matchText) {
  const p = PLANTS[slug]
  if (!p) return
  currentPlantSlug = slug
  stopSpeech()

  $('name').textContent = p.name
  $('species').textContent = p.species
  $('about').textContent = p.about
  $('sun').textContent = p.sun
  $('water').textContent = p.water
  $('care').textContent = p.care

  if ($('greeting')) $('greeting').textContent = p.greeting

  for (const key of ['good', 'bad', 'facts']) {
    $(key).replaceChildren(
      ...p[key].map((t) => Object.assign(document.createElement('li'), { textContent: t }))
    )
  }

  $('match').textContent = matchText
  const uploadCard = document.querySelector('#page-identify > .card:not(#result)')
  if (uploadCard) uploadCard.hidden = true

  clearTimeout(introTimer)
  $('result').classList.add('intro')
  introTimer = setTimeout(() => $('result').classList.remove('intro'), 900)
  scrollTo(0, 0)

  $('mascot').src = `/plants/${slug}.html?embed=1`
  $('result').hidden = false
  updateSpeechButtons()
}

function resetIdentify() {
  clearTimeout(introTimer)
  stopSpeech()
  currentPlantSlug = null
  const uploadCard = document.querySelector('#page-identify > .card:not(#result)')
  if (uploadCard) uploadCard.hidden = false
  if ($('result')) $('result').hidden = true
  if ($('mascot')) $('mascot').removeAttribute('src')
  if (previewUrl) URL.revokeObjectURL(previewUrl)
  previewUrl = null
  if ($('preview')) $('preview').hidden = true
  if ($('hint')) $('hint').hidden = false
  say('')
  scrollTo(0, 0)
}

async function identify(file) {
  if (!file || busy) return
  stopCamera()

  if (!ALLOWED_TYPES.includes(file.type)) {
    return say('That file type isn’t supported. Please use a JPG, PNG or WEBP photo.', true)
  }
  if (file.size > MAX_SIZE_BYTES) {
    return say('That photo is over 10 MB. Please choose a smaller one.', true)
  }

  if (previewUrl) URL.revokeObjectURL(previewUrl)
  previewUrl = URL.createObjectURL(file)
  $('preview').src = previewUrl
  $('preview').hidden = false
  $('hint').hidden = true
  $('result').hidden = true
  stopSpeech()
  setBusy(true)
  say('Looking at your leaf…')

  try {
    const formData = new FormData()
    formData.append('file', file)

    let response
    try {
      response = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        body: formData,
      })
    } catch {
      throw new Error(
        'Unable to reach the plant identification server. Please make sure the backend is running.'
      )
    }

    let data = null
    try {
      data = await response.json()
    } catch {
      data = null
    }

    if (!response.ok) {
      throw new Error(data?.detail || `Server error (${response.status}). Please try again.`)
    }

    const slug = CLASS_TO_SLUG[data?.plant]
    if (!slug || !PLANTS[slug]) {
      throw new Error(`Unsupported plant class returned: ${data?.plant || 'unknown'}`)
    }

    const confidence = Number(data?.confidence ?? 0)
    const label =
      confidence < CONFIDENCE_THRESHOLD
        ? `Possible match (unconfirmed) · Confidence: ${confidence}% (below ${CONFIDENCE_THRESHOLD}% threshold)`
        : `Match found · Confidence: ${confidence}% (model confidence)`

    say('')
    showPlant(slug, label)
  } catch (err) {
    say(err.message || 'Could not identify that photo. Please try again.', true)
  } finally {
    setBusy(false)
  }
}

function route() {
  const hash = location.hash.slice(1)
  const id = pages.includes(hash) ? hash : 'home'
  pages.forEach((p) => {
    const el = $('page-' + p)
    if (el) el.hidden = p !== id
  })
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('on', a.hash === '#' + id)
  })
  if (id !== 'identify') {
    stopCamera()
    stopSpeech()
  }
  scrollTo(0, 0)
}

function initApp() {
  if (typeof document === 'undefined' || !$('page-home')) return

  addEventListener('hashchange', () => {
    route()
    if (location.hash !== '#identify') resetIdentify()
  })
  route()

  // Populate Explore grid with all 15 plants
  const exploreGrid = document.querySelector('#page-explore .grid')
  if (exploreGrid && exploreGrid.children.length === 0) {
    for (const [slug, p] of Object.entries(PLANTS)) {
      const card = document.createElement('div')
      const img = Object.assign(new Image(), {
        src: `/thumbs/${slug}.webp`,
        alt: `${p.name} character`,
        loading: 'lazy',
      })
      img.style.cssText =
        'position:absolute;right:4px;bottom:0;width:auto;height:96px;margin:0;filter:drop-shadow(0 3px 4px #0008)'
      const photo = Object.assign(new Image(), {
        src: `/photos/${slug}.webp`,
        alt: `${p.name} plant`,
        loading: 'lazy',
      })
      photo.style.cssText = 'height:220px;object-fit:cover;border-radius:12px;margin:0'
      const pic = document.createElement('div')
      pic.style.cssText = 'position:relative;margin-bottom:8px'
      pic.append(photo, img)
      card.append(
        pic,
        Object.assign(document.createElement('h3'), { textContent: p.name }),
        Object.assign(document.createElement('p'), { textContent: p.about })
      )
      card.tabIndex = 0
      card.style.cursor = 'pointer'
      card.onclick = () => {
        location.hash = 'identify'
        setTimeout(() => showPlant(slug, 'From Explore'), 50)
      }
      card.onkeydown = (e) => {
        if (e.key === 'Enter') card.click()
      }
      exploreGrid.append(card)
    }
  }

  // Voice narration controls (React/host owns SpeechSynthesis)
  const GIRLS = ['banyan', 'guava', 'hibiscus', 'mango', 'marigold', 'peace-lily', 'rose', 'tulsi', 'aparajita', 'bougainvillea', 'champa', 'raat-ki-rani', 'kadamba', 'ashoka', 'areca', 'mogra']
  window.speechSynthesis?.getVoices?.()

  function pickVoice(girl) {
    const want = girl
      ? /\bana\b|female|neerja|swara|jenny|aria|samantha|karen|veena|heera|zira/i
      : /\bmale\b|prabhat|ravi|rishi|guy|daniel|david|mark|aaron/i
    const all = (window.speechSynthesis?.getVoices?.() || []).filter(
      (v) => v.lang.startsWith('en') && want.test(v.name)
    )
    const score = (v) =>
      (/\bana\b/i.test(v.name) ? 4 : 0) +
      (/natural|neural|enhanced|premium/i.test(v.name) ? 2 : 0) +
      (v.lang === 'en-IN' ? 1 : 0)
    return all.sort((a, b) => score(b) - score(a))[0]
  }

  $('speak').onclick = () => {
    if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance === 'undefined') {
      return say('This browser can’t read aloud.', true)
    }
    const slug = currentPlantSlug
    const p = PLANTS[slug]
    if (!p) return

    window.speechSynthesis.cancel()
    const girl = GIRLS.includes(slug)
    const voice = pickVoice(girl)
    const lines = [p.greeting, 'My benefits:', ...p.good, 'Watch out!', ...p.bad]

    speechState = 'playing'
    updateSpeechButtons()

    lines.forEach((line, idx) => {
      const u = new window.SpeechSynthesisUtterance(line)
      if (voice) {
        u.voice = voice
        u.lang = voice.lang
      }
      u.pitch = girl ? 1.25 : voice ? 1.1 : 1
      u.rate = 0.94
      u.volume = 0.9
      if (idx === lines.length - 1) {
        u.onend = () => {
          speechState = 'idle'
          updateSpeechButtons()
        }
        u.onerror = () => {
          speechState = 'idle'
          updateSpeechButtons()
        }
      }
      window.speechSynthesis.speak(u)
    })
  }

  $('pause').onclick = () => {
    if (!window.speechSynthesis) return
    if (speechState === 'playing') {
      window.speechSynthesis.pause()
      speechState = 'paused'
      updateSpeechButtons()
    } else if (speechState === 'paused') {
      window.speechSynthesis.resume()
      speechState = 'playing'
      updateSpeechButtons()
    }
  }

  $('stop').onclick = stopSpeech
  $('more').onclick = resetIdentify

  // Upload & Camera handlers
  $('choose').onclick = () => $('file').click()
  for (const id of ['file', 'shot']) {
    $(id).onchange = (e) => {
      identify(e.target.files[0])
      e.target.value = ''
    }
  }

  $('camera').onclick = async () => {
    if (stream) {
      const v = $('video')
      if (!v.videoWidth) return
      const c = Object.assign(document.createElement('canvas'), {
        width: v.videoWidth,
        height: v.videoHeight,
      })
      c.getContext('2d').drawImage(v, 0, 0)
      c.toBlob(
        (b) => b && identify(new File([b], 'leaf.jpg', { type: 'image/jpeg' })),
        'image/jpeg',
        0.9
      )
      return
    }

    if (!navigator.mediaDevices?.getUserMedia) return $('shot').click()
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
      })
      if (location.hash !== '#identify') return stopCamera()
      $('video').srcObject = stream
      $('video').hidden = false
      $('preview').hidden = $('hint').hidden = true
      $('camera').textContent = 'Take Photo'
      say('Point at one leaf, then press Take Photo.')
    } catch {
      say('Camera is blocked or missing. Allow access, or use Choose Photo.', true)
    }
  }

  const drop = $('drop')
  drop.style.cursor = 'pointer'
  drop.onclick = () => {
    if (!stream && !busy) $('file').click()
  }
  drop.ondragover = (e) => {
    e.preventDefault()
    drop.classList.add('over')
  }
  drop.ondragleave = () => drop.classList.remove('over')
  drop.ondrop = (e) => {
    e.preventDefault()
    drop.classList.remove('over')
    identify(e.dataTransfer.files[0])
  }

  // Parallax background
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let x = 0
    let y = 0
    let queued = false
    addEventListener('pointermove', (e) => {
      x = (e.clientX / innerWidth) * 2 - 1
      y = (e.clientY / innerHeight) * 2 - 1
      if (queued) return
      queued = true
      requestAnimationFrame(() => {
        queued = false
        document.body.style.setProperty('--x', x)
        document.body.style.setProperty('--y', y)
      })
    })
  }
}

initApp()