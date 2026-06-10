// Universumpedia article database.
// Body text uses a tiny wiki markup: [[Article Title]] or [[Title|label]]
// for internal links, '''bold''' for emphasis. Sections render as h2.
const ARTICLES = [
  {
    title: "Universe",
    summary:
      "The '''Universe''' is all of space and time and their contents, including planets, stars, galaxies, and all other forms of matter and energy. According to the prevailing cosmological model, it began with the [[Big Bang]] approximately 13.8 billion years ago and has been expanding ever since.",
    emblem: "🌌",
    infobox: {
      Age: "≈ 13.8 billion years",
      Diameter: "≥ 93 billion light-years (observable)",
      "Mean density": "≈ 9.9 × 10⁻²⁷ kg/m³",
      Composition: "68% dark energy, 27% dark matter, 5% ordinary matter",
      Temperature: "2.725 K (cosmic background)",
    },
    sections: [
      {
        heading: "Etymology",
        text: "The word ''universe'' derives from the Latin '''universum''', meaning \"all things turned into one\". The name of this encyclopedia, Universumpedia, honours that same root.",
      },
      {
        heading: "Structure",
        text: "On the largest scales, matter in the Universe is arranged in a vast cosmic web of filaments and voids. Filaments contain clusters and superclusters of galaxies such as the [[Milky Way]] and the [[Andromeda Galaxy]], while the voids between them are nearly empty regions spanning hundreds of millions of light-years. Distances at this scale are measured in units such as the [[Light-year]].",
      },
      {
        heading: "Composition",
        text: "Ordinary (baryonic) matter — the stuff of stars like the [[Sun]], planets like [[Earth]], and people — makes up only about five percent of the total energy content of the Universe. The remainder consists of dark matter, which interacts gravitationally but emits no light, and dark energy, a mysterious component driving the accelerating expansion of space.",
      },
      {
        heading: "Fate",
        text: "The long-term fate of the Universe depends on the nature of dark energy. Leading scenarios include eternal expansion ending in a \"heat death\", a runaway \"Big Rip\", or a re-collapse known as the \"Big Crunch\". Current observations favour continued, accelerating expansion.",
      },
    ],
    seeAlso: ["Big Bang", "Milky Way", "Black Hole"],
    categories: ["Cosmology", "Physics"],
  },
  {
    title: "Big Bang",
    summary:
      "The '''Big Bang''' is the prevailing cosmological model explaining the origin and evolution of the [[Universe]]. It describes how the Universe expanded from an extremely hot, dense initial state about '''13.8 billion years ago''' and continues to expand today.",
    emblem: "💥",
    infobox: {
      "Event type": "Cosmological origin event",
      "Time": "≈ 13.8 billion years ago",
      "Initial temperature": "> 10³² K (Planck epoch)",
      "Key evidence": "Cosmic microwave background, redshift of galaxies, light element abundances",
    },
    sections: [
      {
        heading: "Overview",
        text: "Contrary to its name, the Big Bang was not an explosion '''in''' space but an expansion '''of''' space itself. In the first fraction of a second the Universe underwent a brief period of exponential growth called inflation, after which it cooled enough for fundamental particles, then atomic nuclei, and eventually atoms to form.",
      },
      {
        heading: "Evidence",
        text: "Three independent lines of evidence support the model: the observed expansion of the Universe (galaxies recede faster the farther away they are), the cosmic microwave background radiation — a faint afterglow of the hot early Universe at 2.7 kelvin — and the measured abundances of hydrogen, helium and lithium, which match predictions of primordial nucleosynthesis.",
      },
      {
        heading: "Timeline",
        text: "After roughly 380,000 years the Universe became transparent to light. The first stars ignited within a few hundred million years, and galaxies such as the [[Milky Way]] assembled over the following billions of years. The [[Solar System]], including the [[Sun]] and [[Earth]], formed about 4.6 billion years ago — more than nine billion years after the Big Bang.",
      },
    ],
    seeAlso: ["Universe", "Light-year"],
    categories: ["Cosmology", "Physics"],
  },
  {
    title: "Milky Way",
    summary:
      "The '''Milky Way''' is the barred spiral galaxy that contains the [[Solar System]]. Seen from [[Earth]], it appears as a hazy band of light across the night sky, formed by the combined glow of hundreds of billions of distant stars.",
    emblem: "🌠",
    infobox: {
      Type: "Barred spiral galaxy (SBbc)",
      Diameter: "≈ 100,000 light-years",
      Stars: "100–400 billion",
      Mass: "≈ 1.5 trillion solar masses",
      "Galactic center": "Sagittarius A* (supermassive black hole)",
    },
    sections: [
      {
        heading: "Structure",
        text: "The Milky Way consists of a central bar-shaped core, four major spiral arms, and a surrounding halo of old stars and globular clusters. At its heart lies Sagittarius A*, a supermassive [[Black Hole]] of about four million solar masses, imaged directly for the first time in 2022.",
      },
      {
        heading: "The Sun's place",
        text: "The [[Sun]] orbits the galactic centre at a distance of about 27,000 [[Light-year|light-years]], inside a minor arm called the Orion Spur. One full orbit — a \"galactic year\" — takes roughly 230 million years.",
      },
      {
        heading: "Future collision",
        text: "The Milky Way and the neighbouring [[Andromeda Galaxy]] are approaching each other at about 110 km/s and are expected to merge in roughly 4–5 billion years, eventually forming a single giant elliptical galaxy sometimes nicknamed \"Milkomeda\".",
      },
    ],
    seeAlso: ["Andromeda Galaxy", "Solar System", "Black Hole"],
    categories: ["Galaxies", "Astronomy"],
  },
  {
    title: "Andromeda Galaxy",
    summary:
      "The '''Andromeda Galaxy''' (Messier 31) is a barred spiral galaxy approximately 2.5 million [[Light-year|light-years]] from [[Earth]], and the nearest major galaxy to the [[Milky Way]]. It is the most distant object readily visible to the naked eye.",
    emblem: "🌀",
    infobox: {
      Designation: "M31, NGC 224",
      Type: "Barred spiral galaxy (SA(s)b)",
      Distance: "≈ 2.5 million light-years",
      Diameter: "≈ 152,000 light-years",
      Stars: "≈ 1 trillion",
    },
    sections: [
      {
        heading: "Observation",
        text: "Under dark skies Andromeda appears as a faint, elongated smudge in the constellation of the same name. Its light left the galaxy 2.5 million years ago — before modern humans existed — making naked-eye observation a literal look into the deep past.",
      },
      {
        heading: "Relationship to the Milky Way",
        text: "Andromeda and the [[Milky Way]] are the two dominant members of the Local Group, a collection of more than 80 galaxies. The two giants are gravitationally bound and on a collision course, with a merger predicted in about 4–5 billion years — around the same time the [[Sun]] swells into a red giant.",
      },
    ],
    seeAlso: ["Milky Way", "Universe"],
    categories: ["Galaxies", "Astronomy"],
  },
  {
    title: "Solar System",
    summary:
      "The '''Solar System''' is the gravitationally bound system of the [[Sun]] and the objects that orbit it: eight planets including [[Earth]], at least five dwarf planets, hundreds of moons, and countless asteroids and comets. It formed '''4.6 billion years ago''' from the collapse of a giant molecular cloud.",
    emblem: "🪐",
    infobox: {
      Age: "≈ 4.6 billion years",
      Star: "The Sun (G2V)",
      Planets: "8 (Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune)",
      "Dwarf planets": "Pluto, Ceres, Eris, Makemake, Haumea",
      Location: "Orion Spur, Milky Way",
    },
    sections: [
      {
        heading: "Layout",
        text: "The four inner planets — Mercury, Venus, [[Earth]] and Mars — are small rocky worlds. Beyond the asteroid belt lie the gas giants Jupiter and Saturn and the ice giants Uranus and Neptune. Past Neptune stretches the Kuiper Belt of icy bodies, and far beyond that the hypothesised Oort Cloud, the source of long-period comets.",
      },
      {
        heading: "Formation",
        text: "The Solar System condensed from a rotating disk of gas and dust left over from earlier generations of stars. The [[Sun]] captured 99.86% of the disk's mass; the planets accreted from the rest. Heavy elements in [[Earth]] and in our own bodies were forged inside ancient stars and scattered by supernovae — a direct material link to the wider [[Universe]].",
      },
      {
        heading: "Exploration",
        text: "Spacecraft have visited every planet in the Solar System. Voyager 1, launched in 1977, crossed into interstellar space in 2012 and is currently the most distant human-made object, more than 24 billion kilometres from home. The search for worlds beyond our system is covered at [[Exoplanet]].",
      },
    ],
    seeAlso: ["Sun", "Earth", "Exoplanet"],
    categories: ["Solar System", "Astronomy"],
  },
  {
    title: "Sun",
    summary:
      "The '''Sun''' is the star at the centre of the [[Solar System]]. A nearly perfect sphere of hot plasma, it converts about four million tonnes of matter into energy every second through nuclear fusion, providing the light and warmth that sustain life on [[Earth]].",
    emblem: "☀️",
    infobox: {
      "Spectral class": "G2V (yellow dwarf)",
      Age: "≈ 4.6 billion years",
      Diameter: "1.39 million km (109 × Earth)",
      Mass: "1.989 × 10³⁰ kg (333,000 × Earth)",
      "Surface temperature": "≈ 5,500 °C",
      "Core temperature": "≈ 15 million °C",
    },
    sections: [
      {
        heading: "Energy production",
        text: "In the Sun's core, hydrogen nuclei fuse into helium via the proton–proton chain. The energy released takes up to 170,000 years to random-walk its way to the surface, then just over eight minutes to travel the 150 million kilometres to [[Earth]] as sunlight.",
      },
      {
        heading: "Solar activity",
        text: "The Sun's magnetic field drives an 11-year cycle of sunspots, flares and coronal mass ejections. Strong eruptions can trigger geomagnetic storms on Earth, producing auroras and occasionally disrupting satellites and power grids.",
      },
      {
        heading: "Life cycle",
        text: "The Sun is about halfway through its hydrogen-burning life. In roughly five billion years it will expand into a red giant, likely engulfing Mercury and Venus, before shedding its outer layers and fading as a white dwarf. Stars far more massive than the Sun can instead end their lives by collapsing into a [[Black Hole]].",
      },
    ],
    seeAlso: ["Solar System", "Earth", "Black Hole"],
    categories: ["Stars", "Solar System", "Astronomy"],
  },
  {
    title: "Earth",
    summary:
      "'''Earth''' is the third planet from the [[Sun]] and the only known world to harbour life. About 71% of its surface is covered by liquid water, and its nitrogen–oxygen atmosphere and magnetic field shield the biosphere from harmful radiation.",
    emblem: "🌍",
    infobox: {
      "Orbital position": "3rd planet from the Sun",
      "Mean radius": "6,371 km",
      Mass: "5.97 × 10²⁴ kg",
      "Orbital period": "365.25 days",
      "Rotation period": "23 h 56 m 4 s",
      Satellites: "1 (the Moon)",
      Age: "≈ 4.54 billion years",
    },
    sections: [
      {
        heading: "Structure",
        text: "Earth is layered like an onion: a solid inner core of iron and nickel, a liquid outer core whose churning generates the planet's magnetic field, a slowly convecting rocky mantle, and a thin crust broken into tectonic plates whose motion builds mountains and triggers earthquakes.",
      },
      {
        heading: "Life",
        text: "Life appeared in Earth's oceans at least 3.5 billion years ago and has since spread to virtually every environment on the planet. Earth remains the only place in the [[Universe]] where life is known to exist, which makes the discovery of potentially habitable [[Exoplanet|exoplanets]] one of the central quests of modern astronomy.",
      },
      {
        heading: "The Moon",
        text: "Earth's single natural satellite, the Moon, likely formed from debris ejected when a Mars-sized body struck the young Earth. The Moon stabilises Earth's axial tilt and drives ocean tides; it is also the only other world humans have walked on, during the Apollo missions of 1969–1972.",
      },
    ],
    seeAlso: ["Sun", "Solar System", "Exoplanet"],
    categories: ["Planets", "Solar System"],
  },
  {
    title: "Black Hole",
    summary:
      "A '''black hole''' is a region of spacetime where gravity is so strong that nothing — not even light — can escape from within its boundary, the '''event horizon'''. Black holes form when massive stars collapse at the end of their lives, and supermassive ones lurk at the centres of most galaxies, including the [[Milky Way]].",
    emblem: "⚫",
    infobox: {
      Predicted: "1916 (Karl Schwarzschild, from general relativity)",
      "First image": "2019 (M87*, Event Horizon Telescope)",
      Types: "Stellar, intermediate, supermassive, (primordial?)",
      "Key boundary": "Event horizon",
      "Nearest known": "Gaia BH1, ≈ 1,560 light-years",
    },
    sections: [
      {
        heading: "Formation",
        text: "When a star much more massive than the [[Sun]] exhausts its nuclear fuel, its core collapses under gravity. If the remnant exceeds about three solar masses, no known force can halt the collapse and a stellar black hole is born. Supermassive black holes, millions to billions of solar masses, grew over cosmic time at the hearts of galaxies.",
      },
      {
        heading: "Properties",
        text: "A black hole is completely described by just three numbers: mass, spin, and electric charge. Near the event horizon, time dilation becomes extreme — an effect of general relativity. Matter spiralling in forms a brilliantly hot accretion disk, making the surroundings of black holes some of the brightest objects in the [[Universe]].",
      },
      {
        heading: "Observation",
        text: "In 2015 the LIGO observatories detected gravitational waves from two merging black holes, opening a new window on the cosmos. In 2019 the Event Horizon Telescope produced the first direct image of a black hole's shadow, in the galaxy M87, followed in 2022 by an image of Sagittarius A* in our own [[Milky Way]].",
      },
    ],
    seeAlso: ["Milky Way", "Universe", "Sun"],
    categories: ["Black holes", "Physics", "Astronomy"],
  },
  {
    title: "Light-year",
    summary:
      "A '''light-year''' is a unit of length equal to the distance light travels through vacuum in one Julian year: about '''9.46 trillion kilometres'''. Despite the name, it measures distance, not time, and is the standard yardstick for the vast scales of the [[Universe]].",
    emblem: "📏",
    infobox: {
      Symbol: "ly",
      Value: "9.4607 × 10¹² km",
      "In astronomical units": "≈ 63,241 AU",
      "In parsecs": "≈ 0.3066 pc",
      "Defined by": "Speed of light × 1 Julian year",
    },
    sections: [
      {
        heading: "Sense of scale",
        text: "Light crosses the distance from the [[Sun]] to [[Earth]] in 8.3 minutes, reaches Neptune in about four hours, and takes 4.25 years to arrive at Proxima Centauri, the nearest star. The [[Milky Way]] spans about 100,000 light-years, and the [[Andromeda Galaxy]] lies 2.5 million light-years away.",
      },
      {
        heading: "Looking back in time",
        text: "Because light travels at a finite speed, every astronomical observation is a look into the past: an object 1,000 light-years away is seen as it was 1,000 years ago. The most distant galaxies observed are seen as they were over 13 billion years ago, shortly after the [[Big Bang]].",
      },
    ],
    seeAlso: ["Universe", "Big Bang"],
    categories: ["Units of measurement", "Astronomy"],
  },
  {
    title: "Exoplanet",
    summary:
      "An '''exoplanet''' is a planet that orbits a star outside the [[Solar System]]. Since the first confirmed detection in 1992, astronomers have catalogued more than '''5,800''' exoplanets, ranging from scorched gas giants to rocky worlds in their stars' habitable zones.",
    emblem: "🔭",
    infobox: {
      "First confirmed": "1992 (pulsar planets, PSR B1257+12)",
      "First around a Sun-like star": "1995 (51 Pegasi b)",
      "Confirmed count": "5,800+ (and rising)",
      "Main detection methods": "Transit photometry, radial velocity",
      "Notable missions": "Kepler, TESS, JWST",
    },
    sections: [
      {
        heading: "Detection methods",
        text: "Most exoplanets are found indirectly. The transit method watches for the tiny dip in starlight when a planet crosses its star's face; the radial-velocity method measures the star's wobble caused by an orbiting planet's gravity. Space telescopes such as Kepler and TESS have industrialised the search.",
      },
      {
        heading: "Habitability",
        text: "Of greatest interest are rocky planets in the habitable zone — the range of orbits where liquid water could persist on the surface, as it does on [[Earth]]. Systems such as TRAPPIST-1, with seven Earth-sized worlds, are prime targets for the James Webb Space Telescope, which can probe exoplanet atmospheres for water vapour and potential biosignatures.",
      },
      {
        heading: "Diversity",
        text: "Exoplanets have proven far stranger than the planets of our [[Solar System]]: \"hot Jupiters\" that orbit their star in days, \"super-Earths\" with no local analogue, and rogue planets drifting starless through the [[Milky Way]]. Statistically, there are more planets than stars in the galaxy.",
      },
    ],
    seeAlso: ["Solar System", "Earth", "Sun"],
    categories: ["Planets", "Astronomy"],
  },
];
