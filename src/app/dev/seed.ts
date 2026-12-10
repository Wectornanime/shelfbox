import { imageService } from "@/app/composition/imageService";
import Collection from "@/domain/entities/Collection";
import Miniature from "@/domain/entities/Miniature";
import Tag from "@/domain/entities/Tag";
import { normalizeTagName } from "@/domain/utils/tag";
import Image from "@/domain/value-objects/Image";
import { dexieDatabase } from "@/infrastructure/database";

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
const SEED_DATE_START = Date.UTC(2025, 11, 1);

interface SeedTag {
  id: string;
  name: string;
}

interface SeedImage {
  label: string;
  colors: [string, string];
}

interface SeedMiniature {
  id: string;
  name: string;
  description?: string;
  brand: string;
  scale: string;
  quantity: number;
  favorite: boolean;
  acquired: boolean;
  image: SeedImage;
  gallery?: SeedImage[];
}

interface SeedCollection {
  id: string;
  name: string;
  description: string;
  image: SeedImage;
  miniatures: SeedMiniature[];
}

export interface DevDatabaseStats {
  collections: number;
  miniatures: number;
  images: number;
  tags: number;
}

export interface DevSeedCommands {
  fill: () => Promise<boolean>;
  clear: () => Promise<void>;
  reset: () => Promise<void>;
  status: () => Promise<DevDatabaseStats>;
  help: () => void;
}

declare global {
  interface Window {
    shelfboxDev?: DevSeedCommands;
  }
}

const SEED_COLLECTIONS: SeedCollection[] = [
  {
    id: "dev-seed-collection-jdm",
    name: "JDM Legends",
    description: "Ícones japoneses que marcaram gerações.",
    image: { label: "JDM", colors: ["#ef4444", "#7f1d1d"] },
    miniatures: [
      {
        id: "dev-seed-miniature-skyline",
        name: "Nissan Skyline GT-R R34",
        description: "O lendário Godzilla em escala reduzida.",
        brand: "Hot Wheels",
        scale: "1:64",
        quantity: 2,
        favorite: true,
        acquired: true,
        image: { label: "SKYLINE", colors: ["#3b82f6", "#1e3a8a"] },
        gallery: [
          { label: "SKYLINE SIDE", colors: ["#60a5fa", "#1e40af"] },
          { label: "SKYLINE REAR", colors: ["#818cf8", "#312e81"] },
        ],
      },
      {
        id: "dev-seed-miniature-supra",
        name: "Toyota Supra MK4",
        description: "Estrela das ruas e das pistas.",
        brand: "Mini GT",
        scale: "1:64",
        quantity: 1,
        favorite: true,
        acquired: false,
        image: { label: "SUPRA", colors: ["#f97316", "#7c2d12"] },
        gallery: [{ label: "SUPRA SIDE", colors: ["#fb923c", "#9a3412"] }],
      },
      {
        id: "dev-seed-miniature-rx7",
        name: "Mazda RX-7 FD",
        description: "Rotativo com linhas atemporais.",
        brand: "Tomica",
        scale: "1:64",
        quantity: 1,
        favorite: false,
        acquired: true,
        image: { label: "RX-7", colors: ["#22c55e", "#14532d"] },
      },
      {
        id: "dev-seed-miniature-nsx",
        name: "Honda NSX NA1",
        description: "A resposta japonesa às supercarros.",
        brand: "Greenlight",
        scale: "1:43",
        quantity: 1,
        favorite: false,
        acquired: false,
        image: { label: "NSX", colors: ["#eab308", "#713f12"] },
      },
    ],
  },
  {
    id: "dev-seed-collection-supercars",
    name: "Supercars",
    description: "Máquinas extremas para colecionar.",
    image: { label: "SUPER", colors: ["#8b5cf6", "#4c1d95"] },
    miniatures: [
      {
        id: "dev-seed-miniature-gt3",
        name: "Porsche 911 GT3 RS",
        description: "Aerodinâmica e precisão alemã.",
        brand: "Bburago",
        scale: "1:24",
        quantity: 1,
        favorite: true,
        acquired: true,
        image: { label: "GT3", colors: ["#f43f5e", "#881337"] },
      },
      {
        id: "dev-seed-miniature-f40",
        name: "Ferrari F40",
        description: "Um clássico instantâneo dos anos 80.",
        brand: "Hot Wheels",
        scale: "1:64",
        quantity: 3,
        favorite: true,
        acquired: true,
        image: { label: "F40", colors: ["#dc2626", "#450a0a"] },
        gallery: [
          { label: "F40 SIDE", colors: ["#ef4444", "#7f1d1d"] },
          { label: "F40 REAR", colors: ["#f87171", "#991b1b"] },
        ],
      },
      {
        id: "dev-seed-miniature-countach",
        name: "Lamborghini Countach",
        description: "Cunhas e portas tesoura.",
        brand: "Maisto",
        scale: "1:18",
        quantity: 1,
        favorite: false,
        acquired: true,
        image: { label: "COUNTACH", colors: ["#facc15", "#854d0e"] },
      },
      {
        id: "dev-seed-miniature-f1",
        name: "McLaren F1",
        description: "Velocidade naturalmente aspirada.",
        brand: "Sparky",
        scale: "1:43",
        quantity: 1,
        favorite: true,
        acquired: false,
        image: { label: "F1", colors: ["#06b6d4", "#164e63"] },
      },
    ],
  },
  {
    id: "dev-seed-collection-rally",
    name: "Rally & Off-road",
    description: "Aventura fora do asfalto.",
    image: { label: "RALLY", colors: ["#f59e0b", "#78350f"] },
    miniatures: [
      {
        id: "dev-seed-miniature-bronco",
        name: "Ford Bronco",
        description: "Trilhas, lama e liberdade.",
        brand: "Greenlight",
        scale: "1:64",
        quantity: 1,
        favorite: false,
        acquired: true,
        image: { label: "BRONCO", colors: ["#0ea5e9", "#0c4a6e"] },
      },
      {
        id: "dev-seed-miniature-defender",
        name: "Land Rover Defender",
        description: "Robustez em qualquer terreno.",
        brand: "Maisto",
        scale: "1:24",
        quantity: 1,
        favorite: true,
        acquired: false,
        image: { label: "DEFENDER", colors: ["#84cc16", "#365314"] },
      },
      {
        id: "dev-seed-miniature-wrx",
        name: "Subaru Impreza WRX",
        description: "Rally azul com alma de campeão.",
        brand: "Johnny Lightning",
        scale: "1:64",
        quantity: 2,
        favorite: true,
        acquired: true,
        image: { label: "WRX", colors: ["#2563eb", "#172554"] },
      },
      {
        id: "dev-seed-miniature-delta",
        name: "Lancia Delta Integrale",
        description: "Uma lenda dos especiais de rally.",
        brand: "Mini GT",
        scale: "1:64",
        quantity: 1,
        favorite: false,
        acquired: false,
        image: { label: "DELTA", colors: ["#e11d48", "#4c0519"] },
      },
    ],
  },
  {
    id: "dev-seed-collection-movies",
    name: "Carros de Cinema",
    description: "Estrelas que saíram das telonas.",
    image: { label: "MOVIE", colors: ["#14b8a6", "#134e4a"] },
    miniatures: [
      {
        id: "dev-seed-miniature-eleanor",
        name: "Ford Mustang Eleanor",
        description: "A silhueta inconfundível de 60 segundos.",
        brand: "Hot Wheels",
        scale: "1:64",
        quantity: 1,
        favorite: true,
        acquired: true,
        image: { label: "ELEANOR", colors: ["#64748b", "#1e293b"] },
        gallery: [{ label: "ELEANOR SIDE", colors: ["#94a3b8", "#334155"] }],
      },
      {
        id: "dev-seed-miniature-delorean",
        name: "DeLorean DMC-12",
        description: "Viagem no tempo em aço inoxidável.",
        brand: "Johnny Lightning",
        scale: "1:64",
        quantity: 1,
        favorite: true,
        acquired: false,
        image: { label: "DELOREAN", colors: ["#94a3b8", "#334155"] },
      },
      {
        id: "dev-seed-miniature-kitt",
        name: "Pontiac Firebird KITT",
        description: "O carro que fala e resolve tudo.",
        brand: "Greenlight",
        scale: "1:43",
        quantity: 1,
        favorite: false,
        acquired: true,
        image: { label: "KITT", colors: ["#111827", "#000000"] },
      },
    ],
  },
];

const SEED_TAGS: SeedTag[] = [
  { id: "dev-seed-tag-jdm", name: "JDM" },
  { id: "dev-seed-tag-classicos", name: "Clássicos" },
  { id: "dev-seed-tag-supercarros", name: "Supercarros" },
  { id: "dev-seed-tag-rally", name: "Rally" },
  { id: "dev-seed-tag-offroad", name: "Off-road" },
  { id: "dev-seed-tag-cinema", name: "Cinema" },
  { id: "dev-seed-tag-favoritas", name: "Favoritas" },
  { id: "dev-seed-tag-hot-wheels", name: "Hot Wheels" },
  { id: "dev-seed-tag-mini-gt", name: "Mini GT" },
  { id: "dev-seed-tag-greenlight", name: "Greenlight" },
];

const SEED_COLLECTION_TAG_IDS: Record<string, string[]> = {
  "dev-seed-collection-jdm": ["dev-seed-tag-jdm", "dev-seed-tag-classicos"],
  "dev-seed-collection-supercars": [
    "dev-seed-tag-supercarros",
    "dev-seed-tag-classicos",
  ],
  "dev-seed-collection-rally": ["dev-seed-tag-rally", "dev-seed-tag-offroad"],
  "dev-seed-collection-movies": [
    "dev-seed-tag-cinema",
    "dev-seed-tag-classicos",
  ],
};

const SEED_MINIATURE_TAG_IDS: Record<string, string[]> = {
  "dev-seed-miniature-skyline": [
    "dev-seed-tag-jdm",
    "dev-seed-tag-favoritas",
    "dev-seed-tag-hot-wheels",
  ],
  "dev-seed-miniature-supra": [
    "dev-seed-tag-jdm",
    "dev-seed-tag-favoritas",
    "dev-seed-tag-mini-gt",
  ],
  "dev-seed-miniature-rx7": ["dev-seed-tag-jdm"],
  "dev-seed-miniature-nsx": ["dev-seed-tag-jdm", "dev-seed-tag-classicos"],
  "dev-seed-miniature-gt3": [
    "dev-seed-tag-supercarros",
    "dev-seed-tag-favoritas",
  ],
  "dev-seed-miniature-f40": [
    "dev-seed-tag-supercarros",
    "dev-seed-tag-classicos",
    "dev-seed-tag-favoritas",
    "dev-seed-tag-hot-wheels",
  ],
  "dev-seed-miniature-countach": [
    "dev-seed-tag-supercarros",
    "dev-seed-tag-classicos",
  ],
  "dev-seed-miniature-f1": [
    "dev-seed-tag-supercarros",
    "dev-seed-tag-favoritas",
  ],
  "dev-seed-miniature-bronco": [
    "dev-seed-tag-offroad",
    "dev-seed-tag-greenlight",
  ],
  "dev-seed-miniature-defender": [
    "dev-seed-tag-offroad",
    "dev-seed-tag-favoritas",
  ],
  "dev-seed-miniature-wrx": ["dev-seed-tag-rally", "dev-seed-tag-favoritas"],
  "dev-seed-miniature-delta": [
    "dev-seed-tag-rally",
    "dev-seed-tag-classicos",
    "dev-seed-tag-mini-gt",
  ],
  "dev-seed-miniature-eleanor": [
    "dev-seed-tag-cinema",
    "dev-seed-tag-hot-wheels",
    "dev-seed-tag-favoritas",
  ],
  "dev-seed-miniature-delorean": [
    "dev-seed-tag-cinema",
    "dev-seed-tag-classicos",
    "dev-seed-tag-favoritas",
  ],
  "dev-seed-miniature-kitt": ["dev-seed-tag-cinema", "dev-seed-tag-greenlight"],
};

function createSeedDate(index: number): Date {
  return new Date(SEED_DATE_START + index * DAY_IN_MILLISECONDS);
}

function createSeedImageBlob({ label, colors }: SeedImage): Blob {
  const [from, to] = colors;

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="seed-gradient" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}" />
      <stop offset="1" stop-color="${to}" />
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#seed-gradient)" />
  <circle cx="410" cy="90" r="120" fill="#ffffff" opacity="0.12" />
  <circle cx="70" cy="440" r="150" fill="#ffffff" opacity="0.08" />
  <text
    x="50%"
    y="52%"
    text-anchor="middle"
    dominant-baseline="middle"
    fill="#ffffff"
    font-family="Arial, Helvetica, sans-serif"
    font-size="56"
    font-weight="700"
    letter-spacing="2"
  >${label}</text>
</svg>`;

  return new Blob([svg], { type: "image/svg+xml" });
}

async function saveSeedImage(image: SeedImage): Promise<Image> {
  const path = await imageService.save(createSeedImageBlob(image));

  return {
    id: crypto.randomUUID(),
    path,
    alt: image.label,
  };
}

async function buildSeedData(): Promise<{
  collections: Collection[];
  miniatures: Miniature[];
  tags: Tag[];
}> {
  const collections: Collection[] = [];
  const miniatures: Miniature[] = [];
  const tags: Tag[] = SEED_TAGS.map((seedTag, index) => {
    const tagDate = createSeedDate(index);

    return {
      id: seedTag.id,
      name: seedTag.name,
      normalizedName: normalizeTagName(seedTag.name),
      createdAt: tagDate,
      updatedAt: tagDate,
    };
  });
  let miniatureIndex = 0;

  for (const [collectionIndex, seedCollection] of SEED_COLLECTIONS.entries()) {
    const collectionDate = createSeedDate(collectionIndex);
    const icon = await saveSeedImage(seedCollection.image);

    collections.push({
      id: seedCollection.id,
      name: seedCollection.name,
      description: seedCollection.description,
      icon: icon.path,
      tagIds: SEED_COLLECTION_TAG_IDS[seedCollection.id] ?? [],
      createdAt: collectionDate,
      updatedAt: collectionDate,
    });

    for (const seedMiniature of seedCollection.miniatures) {
      const miniatureDate = createSeedDate(10 + miniatureIndex);
      const coverImage = await saveSeedImage(seedMiniature.image);
      const galleryImages = await Promise.all(
        (seedMiniature.gallery ?? []).map((galleryImage) =>
          saveSeedImage(galleryImage),
        ),
      );

      miniatures.push({
        id: seedMiniature.id,
        collectionId: seedCollection.id,
        name: seedMiniature.name,
        description: seedMiniature.description,
        brand: seedMiniature.brand,
        scale: seedMiniature.scale,
        images: [coverImage, ...galleryImages],
        tagIds: SEED_MINIATURE_TAG_IDS[seedMiniature.id] ?? [],
        quantity: seedMiniature.quantity,
        favorite: seedMiniature.favorite,
        acquired: seedMiniature.acquired,
        acquiredAt: seedMiniature.acquired ? miniatureDate : undefined,
        createdAt: miniatureDate,
        updatedAt: miniatureDate,
      });

      miniatureIndex += 1;
    }
  }

  return { collections, miniatures, tags };
}

async function hasDevDatabaseData(): Promise<boolean> {
  const [collectionCount, miniatureCount, tagCount] = await Promise.all([
    dexieDatabase.collections.count(),
    dexieDatabase.miniatures.count(),
    dexieDatabase.tags.count(),
  ]);

  return collectionCount > 0 || miniatureCount > 0 || tagCount > 0;
}

async function populateDevDatabase(): Promise<void> {
  await clearDevDatabase();

  const { collections, miniatures, tags } = await buildSeedData();

  await dexieDatabase.transaction(
    "rw",
    dexieDatabase.collections,
    dexieDatabase.miniatures,
    dexieDatabase.tags,
    async () => {
      await dexieDatabase.tags.bulkAdd(tags);
      await dexieDatabase.collections.bulkAdd(collections);
      await dexieDatabase.miniatures.bulkAdd(miniatures);
    },
  );
}

export async function getDevDatabaseStats(): Promise<DevDatabaseStats> {
  const [collections, miniatures, images, tags] = await Promise.all([
    dexieDatabase.collections.count(),
    dexieDatabase.miniatures.count(),
    dexieDatabase.images.count(),
    dexieDatabase.tags.count(),
  ]);

  return { collections, miniatures, images, tags };
}

export async function clearDevDatabase(): Promise<void> {
  await dexieDatabase.transaction(
    "rw",
    dexieDatabase.collections,
    dexieDatabase.miniatures,
    dexieDatabase.images,
    dexieDatabase.tags,
    async () => {
      await dexieDatabase.images.clear();
      await dexieDatabase.miniatures.clear();
      await dexieDatabase.collections.clear();
      await dexieDatabase.tags.clear();
    },
  );
}

export async function seedDevDatabase(): Promise<boolean> {
  if (await hasDevDatabaseData()) {
    return false;
  }

  await populateDevDatabase();

  return true;
}

export async function resetDevDatabase(): Promise<void> {
  await populateDevDatabase();
}

export function registerDevSeedCommands(): void {
  window.shelfboxDev = {
    async fill() {
      const seeded = await seedDevDatabase();

      globalThis.console.info(
        seeded
          ? "[ShelfBox Dev] Banco preenchido com dados de exemplo."
          : "[ShelfBox Dev] Banco já possui dados. Use shelfboxDev.reset() para recriar.",
      );

      return seeded;
    },

    async clear() {
      await clearDevDatabase();

      globalThis.console.info("[ShelfBox Dev] Dados removidos.");
    },

    async reset() {
      await resetDevDatabase();

      globalThis.console.info(
        "[ShelfBox Dev] Banco limpo e preenchido novamente.",
      );
    },

    status: getDevDatabaseStats,

    help() {
      globalThis.console.info(
        [
          "[ShelfBox Dev] Comandos disponíveis:",
          "  await shelfboxDev.status() — mostra a quantidade de registros.",
          "  await shelfboxDev.fill() — preenche apenas se o banco estiver vazio.",
          "  await shelfboxDev.clear() — remove todos os dados.",
          "  await shelfboxDev.reset() — limpa e preenche novamente.",
        ].join("\n"),
      );
    },
  };

  globalThis.console.info(
    "[ShelfBox Dev] Comandos disponíveis em window.shelfboxDev. Use shelfboxDev.help().",
  );
}

export async function setupDevSeed(): Promise<void> {
  registerDevSeedCommands();

  const seeded = await seedDevDatabase();

  if (seeded) {
    globalThis.console.info("[ShelfBox Dev] Seed inicial criado.");
  }
}
