// Glasswater Ledger — species, spots, gear and palette tables.
export const W = 1280, H = 720, SURFACE = 252, PANEL_X = 1016;
export const PALETTE = {
  ink: '#17303a', cream: '#fff6e3', panel: '#fdf3da', wood: '#8a5a33', woodDark: '#65401f',
  coral: '#ff7a59', gold: '#ffc53d', teal: '#0e7c86', deep: '#073b4c', green: '#58b368', red: '#e63946',
};
export const SPECIES = [
  { id:'trout', name:'Ember Trout', body:'#e8763a', belly:'#ffd9a0', fin:'#b94a1f', pattern:'spots', len:150, kg:[0.8,3.2], value:11, depth:0.45, fight:0.65, spots:['shallows','arch'], times:['dawn','dusk'] },
  { id:'perch', name:'Glass Perch', body:'#9fd8d2', belly:'#eafffb', fin:'#4fa8a0', pattern:'stripes', len:110, kg:[0.3,1.4], value:8, depth:0.35, fight:0.4, spots:['shallows','arch','deep'], times:['dawn','day','dusk'] },
  { id:'pike', name:'Reed Pike', body:'#5d8f4e', belly:'#d9e6a3', fin:'#3c6631', pattern:'long', len:190, kg:[1.5,5.5], value:10, depth:0.55, fight:0.8, spots:['shallows','arch'], times:['day','dusk'] },
  { id:'catfish', name:'Moon Catfish', body:'#35507a', belly:'#a9c2e0', fin:'#22365a', pattern:'whiskers', len:175, kg:[2.0,7.0], value:13, depth:0.85, fight:0.9, spots:['arch','deep'], times:['dusk','night'] },
  { id:'carp', name:'Sun Carp', body:'#f2b234', belly:'#ffe9a8', fin:'#d9821e', pattern:'scales', len:165, kg:[1.2,4.8], value:20, depth:0.6, fight:0.7, spots:['arch','deep'], times:['dawn','day'] },
  { id:'eel', name:'Lantern Eel', body:'#2b2d5c', belly:'#7f83c9', fin:'#45489b', pattern:'glow', len:200, kg:[0.9,3.0], value:28, depth:0.92, fight:1.0, spots:['deep'], times:['night','dusk'] },
];
export const SPOTS = [
  { id:'shallows', name:'Reed Shallows', depth:0.45, snag:0.04, bite:1.25, hint:'Fast bites, small fish' },
  { id:'arch', name:'Sunken Arch', depth:0.68, snag:0.1, bite:1.0, hint:'Mixed species, snags' },
  { id:'deep', name:'Deep Drop', depth:0.92, snag:0.06, bite:0.8, hint:'Slow bites, big value' },
];
export const GEAR = {
  rods: [
    { id:'willow', name:'Willow Rod', price:0, power:0.8, window:16, desc:'Gentle cast, narrow window' },
    { id:'bamboo', name:'Bamboo Rod', price:120, power:1.0, window:22, desc:'Longer cast, wider window' },
    { id:'carbon', name:'Carbon Rod', price:320, power:1.25, window:30, desc:'Far cast, forgiving window' },
  ],
  lures: [
    { id:'worm', name:'Garden Worm', price:0, bite:1.0, rare:0, desc:'Honest bait for honest fish' },
    { id:'spoon', name:'Copper Spoon', price:90, bite:1.35, rare:0.08, desc:'Flash draws bites faster' },
    { id:'firefly', name:'Firefly Lure', price:260, bite:1.6, rare:0.2, desc:'Glow calls rare deep species' },
  ],
  lines: [
    { id:'cotton', name:'Cotton Line', price:0, strength:70, desc:'Breaks if tension passes 70' },
    { id:'braid', name:'Braided Line', price:150, strength:88, desc:'Breaks if tension passes 88' },
    { id:'silk', name:'Spider-Silk Line', price:380, strength:100, desc:'Nearly unbreakable' },
  ],
};
export function timeOfDay(hour) {
  if (hour < 8) return 'dawn';
  if (hour < 16.5) return 'day';
  if (hour < 19) return 'dusk';
  return 'night';
}
export function speciesFor(spotId, tod, rareBoost = 0) {
  return SPECIES.filter(s => s.spots.includes(spotId))
    .map(s => ({ s, w: (s.times.includes(tod) ? 3 : 0.7) * (1 + rareBoost * (s.value / 30)) }));
}
