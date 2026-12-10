/**
 * Moteur de palettes dynamiques multi-couleurs (16 combinaisons Saison × Météo
 * modulées en continu par la température extérieure de -5 °C à 42 °C).
 */

const BASE_PALETTES = {
	"spring_sunny": { name: "Émeraude Printanière", h1: 158, h2: 142, sat: 72, navL: 34, bgS: 68 },
	"spring_rainy": { name: "Sauge & Brume", h1: 186, h2: 204, sat: 46, navL: 34, bgS: 38 },
	"spring_windy": { name: "Turquoise Alizé", h1: 174, h2: 192, sat: 70, navL: 34, bgS: 62 },
	"spring_snowy": { name: "Givre Lilas", h1: 264, h2: 238, sat: 58, navL: 40, bgS: 54 },

	"summer_sunny": { name: "Ambre Solaire", h1: 32, h2: 16, sat: 84, navL: 42, bgS: 78 },
	"summer_rainy": { name: "Orage Tropical", h1: 226, h2: 248, sat: 74, navL: 38, bgS: 56 },
	"summer_windy": { name: "Lagon Azur", h1: 198, h2: 180, sat: 78, navL: 36, bgS: 68 },
	"summer_snowy": { name: "Glacier Alpin", h1: 240, h2: 210, sat: 64, navL: 40, bgS: 58 },

	"autumn_sunny": { name: "Ocre & Miel", h1: 42, h2: 28, sat: 80, navL: 39, bgS: 72 },
	"autumn_rainy": { name: "Prune d'Automne", h1: 278, h2: 298, sat: 56, navL: 35, bgS: 44 },
	"autumn_windy": { name: "Terracotta & Vent", h1: 18, h2: 32, sat: 74, navL: 37, bgS: 58 },
	"autumn_snowy": { name: "Bordeaux Givré", h1: 332, h2: 350, sat: 62, navL: 36, bgS: 48 },

	"winter_sunny": { name: "Cristal Royal", h1: 214, h2: 228, sat: 76, navL: 36, bgS: 64 },
	"winter_rainy": { name: "Ardoise Orageuse", h1: 218, h2: 232, sat: 32, navL: 30, bgS: 30 },
	"winter_windy": { name: "Aurore Boréale", h1: 254, h2: 282, sat: 68, navL: 36, bgS: 54 },
	"winter_snowy": { name: "Banquise Polaire", h1: 198, h2: 214, sat: 72, navL: 38, bgS: 68 },
};

function clamp(val, min, max) {
	return Math.max(min, Math.min(max, val));
}

function wrapHue(h) {
	return ((Math.round(h) % 360) + 360) % 360;
}

export function computeDynamicPalette({ temperature_c = 20, saison = "spring", meteo = "sunny" }) {
	const key = `${saison}_${meteo}`;
	const base = BASE_PALETTES[key] || BASE_PALETTES.spring_sunny;
	const t = clamp(Number(temperature_c), -5, 42);

	// Modulation continue selon l'écart par rapport à 20 °C
	let hueShift = 0;
	let satBoost = 0;
	let tempTag = "";

	if (t <= 4) {
		// Froid glacial : tire subtilement vers le bleu/cyan polaire
		hueShift = (4 - t) * 1.4;
		satBoost = -4;
		tempTag = " (Gel)";
	} else if (t <= 11) {
		hueShift = (11 - t) * 0.8;
		tempTag = " (Frais)";
	} else if (t >= 34) {
		// Canicule : tire vers le corail/rouge-orangé intense
		hueShift = -(t - 33) * 2.2;
		satBoost = 10;
		tempTag = " (Canicule)";
	} else if (t >= 27) {
		hueShift = -(t - 26) * 1.2;
		satBoost = 6;
		tempTag = " (Chaud)";
	}

	const h1 = wrapHue(base.h1 + hueShift);
	const h2 = wrapHue(base.h2 + hueShift * 0.8);
	const sat = clamp(base.sat + satBoost, 24, 92);
	const navL = clamp(base.navL, 26, 44); // Garantit un excellent contraste avec texte blanc
	const bgL = clamp(96 - (meteo === "rainy" ? 4 : 0) - (t <= 0 ? 1 : 0), 89, 97);
	const bgS = clamp(base.bgS + satBoost * 0.5, 22, 85);

	const navStart = `hsl(${h1}, ${sat}%, ${navL}%)`;
	const navEnd = `hsl(${h2}, ${sat}%, ${clamp(navL - 4, 22, 42)}%)`;
	const bg = `hsl(${h1}, ${bgS}%, ${bgL}%)`;
	const surface = `hsl(${h1}, ${clamp(bgS * 0.35, 10, 35)}%, 99%)`;
	const border = `hsl(${h1}, ${clamp(sat * 0.65, 22, 75)}%, 82%)`;
	const accent = `hsl(${h1}, ${clamp(sat + 6, 35, 92)}%, ${clamp(navL + 3, 30, 45)}%)`;
	const accentHover = `hsl(${h1}, ${clamp(sat + 6, 35, 92)}%, ${clamp(navL - 4, 24, 39)}%)`;
	const softBg = `hsl(${h1}, ${clamp(bgS, 30, 82)}%, 94%)`;
	const softBorder = `hsl(${h1}, ${clamp(sat * 0.7, 28, 78)}%, 76%)`;
	const textAccent = `hsl(${h1}, ${clamp(sat, 35, 88)}%, 26%)`;

	return {
		paletteKey: key,
		paletteName: `${base.name}${tempTag}`,
		swatches: {
			navStart,
			navEnd,
			bg,
			accent,
			border,
			softBg,
		},
		cssVars: {
			"--ihm-nav-start": navStart,
			"--ihm-nav-end": navEnd,
			"--ihm-bg": bg,
			"--ihm-surface": surface,
			"--ihm-border": border,
			"--ihm-accent": accent,
			"--ihm-accent-hover": accentHover,
			"--ihm-soft-bg": softBg,
			"--ihm-soft-border": softBorder,
			"--ihm-text-accent": textAccent,
		},
	};
}
