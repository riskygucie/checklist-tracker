window.APP_CONFIG = {
  SHEET_URL: 'https://docs.google.com/spreadsheets/d/1_jEwp9SI5VpDWS8bCBSV66OGoPCHgTejo_O9w_i8dSs/edit',

  STORAGE_KEYS: {
    API_URL: 'tracker_api_url_v1',
    DATA: 'tracker_data_v1',
    IMAGES: 'tracker_images_v1',
    THEME: 'tracker_theme_v1',
    CUSTOM_LOCATIONS: 'tracker_custom_locations_v1',
    HIDDEN_LOCATIONS: 'tracker_hidden_locations_v1',
    CUSTOM_RARITIES: 'tracker_custom_rarities_v1',
    HIDDEN_RARITIES: 'tracker_hidden_rarities_v1',
    TOTAL_TARGETS: 'tracker_total_targets_v1',
    GAME_COVER: 'tracker_game_cover_v1'
  },

  PLANT_RARITIES: [
    { name: 'Common', color: '#4A4A48', bg: '#ECECEB' },
    { name: 'Uncommon', color: '#263C19', bg: '#E3F0DC' },
    { name: 'Rare', color: '#19364C', bg: '#DCEBF7' },
    { name: 'Epic', color: '#3B244F', bg: '#ECE0F5' },
    { name: 'Legendary', color: '#5E4B1D', bg: '#F8EED2' },
    { name: 'Mythical', color: '#5A2433', bg: '#F7DFE6' },
    { name: 'Divine', color: '#56523D', bg: '#F2EFE2' },
    { name: 'Prismatic', color: '#2B4B52', bg: '#DFEFF2' },
    { name: 'Cosmic', color: '#271F52', bg: '#E4E0F7' },
    { name: 'Abyssal', color: '#0F2342', bg: '#D6E2F5' },
    { name: 'Primal', color: '#542914', bg: '#F5CBB5' },
    { name: 'Ethereal', color: '#57554E', bg: '#FDF9F2' },
    { name: 'Draconic', color: '#4B1958', bg: '#E4B6F2' },
    { name: 'Secret', color: '#163B3D', bg: '#D7EDED' }
  ],

  PLANT_LOCATIONS: [
    'Village', 'Wildwood', 'Frostfall', 'Sea', 'Sky',
    'Fusion', 'Pass Season 1', 'Halloween 2026', 'Harvest Fest 2026', 'Christmas 2026'
  ],

  FISH_RARITIES: [
    { name: 'Normal', color: '#4A4A48', bg: '#ECECEB' },
    { name: 'Rare', color: '#19364C', bg: '#DCEBF7' },
    { name: 'Legend', color: '#5E4B1D', bg: '#F8EED2' },
    { name: 'Secret', color: '#163B3D', bg: '#D7EDED' }
  ],

  FISH_LOCATIONS: [
    'Village', 'Glowroot', 'Wildwood', 'Frostfall',
    'Coast', 'Kelp', 'Coral', 'Deep', 'Storm'
  ],

  DEFAULT_DATA: {
    plant: [
      { no: 1, name: 'Balloon Gourd', rarity: 'Cosmic', locate: 'Sky', gigantic: true, celestial: true, done: true, colossal: false },
      { no: 2, name: 'First Flower', rarity: 'Secret', locate: '', gigantic: false, celestial: false, done: false, colossal: false },
      { no: 3, name: 'Jingle Bell Bush', rarity: '', locate: 'Christmas 2026', gigantic: true, celestial: true, done: true, colossal: false },
      { no: 4, name: 'Lanternfruit Tree', rarity: '', locate: '', gigantic: false, celestial: false, done: false, colossal: false },
      { no: 5, name: 'Void Chalice', rarity: '', locate: '', gigantic: false, celestial: false, done: false, colossal: false }
    ],
    fish: []
  }
};
