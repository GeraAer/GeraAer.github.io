// Derived from the real game catalogue; provenance accompanies the images in game-art/manifest.json.
const assets = {
  "rooms": {
    "room-1": "room-1.webp",
    "room-2": "room-2.webp",
    "room-3": "room-3.webp",
    "room-4": "room-4.webp",
    "room-5": "room-5.webp",
    "room-6": "room-6.webp",
    "room-7": "room-7.webp",
    "room-8": "room-8.webp",
    "room-9": "room-9.webp",
    "room-10": "room-10.webp",
    "room-11": "room-11.webp",
    "room-12": "room-12.webp",
    "room-13": "room-13.webp",
    "room-14": "room-14.webp",
    "room-15": "room-15.webp",
    "room-16": "room-16.webp",
    "room-17": "room-17.webp",
    "room-18": "room-18.webp",
    "room-19": "room-19.webp",
    "room-20": "room-20.webp",
    "room-21": "room-21.webp",
    "room-22": "room-22.webp",
    "room-23": "room-23.webp",
    "room-24": "room-24.webp",
    "room-25": "room-25.webp",
    "room-26": "room-26.webp",
    "room-27": "room-27.webp",
    "room-28": "room-28.webp",
    "room-29": "room-29.webp"
  },
  "materials": {
    "sugar": "sugar.webp",
    "bean": "bean.webp",
    "coffee": "coffee.webp",
    "apple": "apple.webp",
    "preserve-1": "preserve-1.webp",
    "preserve-2": "preserve-2.webp",
    "preserve-3": "preserve-3.webp",
    "house-1": "house-1.webp",
    "house-2": "house-2.webp",
    "house-3": "house-3.webp",
    "house-4": "house-4.webp",
    "house-5": "house-5.webp",
    "house-6": "house-6.webp",
    "house-7": "house-7.webp",
    "house-8": "house-8.webp",
    "house-9": "house-9.webp",
    "house-10": "house-10.webp",
    "house-11": "house-11.webp",
    "house-12": "house-12.webp"
  },
  "recipes": {
    "dish-1": "dish-1.webp",
    "dish-2": "dish-2.webp",
    "dish-3": "dish-3.webp",
    "dish-4": "dish-4.webp",
    "dish-5": "dish-5.webp",
    "dish-6": "dish-6.webp",
    "dish-7": "dish-7.webp",
    "dish-8": "dish-8.webp",
    "dish-9": "dish-9.webp",
    "dish-10": "dish-10.webp",
    "dish-11": "dish-11.webp",
    "dish-12": "dish-12.webp",
    "dish-13": "dish-13.webp",
    "dish-14": "dish-14.webp",
    "dish-15": "dish-15.webp",
    "dish-16": "dish-16.webp",
    "dish-17": "dish-17.webp",
    "dish-18": "dish-18.webp",
    "dish-19": "dish-19.webp",
    "dish-20": "dish-20.webp",
    "dish-21": "dish-21.webp",
    "dish-22": "dish-22.webp",
    "dish-23": "dish-23.webp",
    "dish-24": "dish-24.webp",
    "dish-25": "dish-25.webp",
    "dish-26": "dish-26.webp",
    "dish-27": "dish-27.webp",
    "dish-28": "dish-28.webp",
    "dish-29": "dish-29.webp",
    "dish-30": "dish-30.webp",
    "dish-31": "dish-31.webp",
    "dish-32": "dish-30.webp",
    "dish-33": "dish-33.webp",
    "dish-34": "dish-34.webp",
    "dish-35": "dish-35.webp",
    "dish-36": "dish-36.webp",
    "dish-37": "dish-35.webp",
    "dish-38": "dish-38.webp",
    "dish-39": "dish-39.webp",
    "dish-40": "dish-40.webp",
    "dish-41": "dish-41.webp",
    "dish-42": "dish-42.webp",
    "dish-43": "dish-43.webp",
    "dish-44": "dish-44.webp",
    "dish-45": "dish-45.webp",
    "dish-46": "dish-46.webp",
    "dish-47": "dish-47.webp",
    "dish-48": "dish-48.webp",
    "dish-49": "dish-49.webp"
  },
  "actions": {
    "guest": "action-guest.webp",
    "parcel": "action-parcel.webp",
    "room-card": "action-room-card.webp",
    "explore": "action-explore.webp",
    "lena": "action-lena.webp",
    "ticket": "action-ticket.webp",
    "overview": "action-overview.webp",
    "planning": "dish-23.webp",
    "archive": "action-archive.webp",
    "mail": "action-mail.webp",
    "pass": "action-pass.webp",
    "lenses": "action-lenses.webp",
    "price-board": "action-price-board.webp",
    "fusion-1": "room-10.webp",
    "fusion-2": "action-fusion-2.webp",
    "fusion-3": "action-fusion-3.webp",
    "fusion": "action-fusion-2.webp"
  }
};

export function gameIcon(table, rowOrId) {
  const id = typeof rowOrId === 'string' ? rowOrId : rowOrId?.id;
  if (!Object.hasOwn(assets, table) || !Object.hasOwn(assets[table], id)) return null;
  const filename = assets[table][id];
  const image = document.createElement('img');
  image.className = 'game-art';
  image.dataset.gameTable = table;
  image.dataset.gameId = id;
  image.alt = '';
  image.decoding = 'async';
  const model = table === 'rooms' || (table === 'actions' && id.startsWith('fusion'));
  image.width = model ? 256 : 128;
  image.height = model ? 224 : 128;
  image.src = new URL('./game-art/' + filename, import.meta.url).href;
  return image;
}

window.LenaGameArt = Object.freeze({icon: gameIcon});
