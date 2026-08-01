export const mockUser = {
  id: '786163564205047839',
  username: 'adityalf',
  avatar: '/AdityaLF.png',
  discriminator: '0000',
  global_name: 'AdityaLF'
};

export const mockSpotify = {
  song: 'Notion',
  artist: 'The Rare Occasions',
  coverUrl: '/notion-large-image.jpg',
  timestamps: {
    start: Date.now() - 76000,
    end: Date.now() + 119000
  }
};

export const mockVSCode = {
  name: 'Visual Studio Code',
  application_id: '367827983903490048',
  details: 'Editing App.tsx',
  state: 'Workspace: lanyard-obs-widget',
  timestamps: {
    start: Date.now() - (2 * 3600 + 31 * 60 + 7) * 1000
  },
  assets: {
    large_image: '/vscode-large-image.png',
    small_image: '/vscode-small-image.png'
  }
};

export const mockGame = {
  name: 'Red Dead Redemption 2',
  application_id: '501509653734900480',
  details: 'In Main Story',
  state: 'Chapter 2: Horseshoe Overlook',
  timestamps: {
    start: Date.now() - (3 * 3600 + 17 * 60 + 27) * 1000
  },
  assets: {
    large_image: '/rdr2-large-image.png',
    small_image: '/rdr2-small-image.png'
  }
};
