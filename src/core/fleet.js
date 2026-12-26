// Speed is in world pixels per second. Weapon delays are in seconds.
// Each silhouette is a list of points around the center of the plane.
const fleet = [
  {
    name: "Sunstrike",
    role: "All-rounder",
    color: "#ffb84c",
    speed: 345,
    gun: 0.25,
    bomb: 1.35,
    damage: 1,
    outline: [-30, -15, -22, -15, -12, -5, 6, -5, 14, -3, 32, 1, 15, 6, -24, 6, -29, 2],
    wing: [5, 0, -13, 14, -23, 14, -10, 0],
  },
  {
    name: "Blue Comet",
    role: "Interceptor",
    color: "#39d9ff",
    speed: 455,
    gun: 0.28,
    bomb: 1.7,
    damage: 1.15,
    outline: [-30, -10, -12, -4, 7, -4, 35, 0, 9, 4, -16, 5, -29, 10, -24, 0],
    wing: [14, 0, -26, 16, -17, 5, -12, 0],
  },
  {
    name: "Nightfall",
    role: "Stealth bomber",
    color: "#ba94ff",
    speed: 290,
    gun: 0.31,
    bomb: 0.65,
    damage: 0.95,
    outline: [-31, -17, 4, -5, 15, -4, 32, 0, 4, 7, -32, 16, -21, 5, -29, 0, -21, -5],
    wing: [16, 0, -32, 16, -20, 5, -13, 0],
  },
  {
    name: "Redline",
    role: "Rapid-fire fighter",
    color: "#ff5869",
    speed: 365,
    gun: 0.16,
    bomb: 1.95,
    damage: 1.25,
    outline: [-30, -16, -21, -14, -10, -6, -15, -13, -8, -12, 1, -5, 13, -4, 31, 1, 9, 6, -26, 6],
    wing: [0, 0, 14, 12, 4, 13, -15, 1],
  },
  {
    name: "Ironclad",
    role: "Armored gunship",
    color: "#93db70",
    speed: 255,
    gun: 0.27,
    bomb: 1.1,
    damage: 0.65,
    outline: [-28, -14, -19, -14, -14, -7, 9, -7, 18, -5, 28, 0, 23, 6, 8, 9, -21, 8, -29, 4],
    wing: [6, 0, 0, 14, -17, 14, -13, 0],
  },
  {
    name: "Solar Flare",
    role: "Fast strike bomber",
    color: "#ff8551",
    speed: 405,
    gun: 0.34,
    bomb: 0.88,
    damage: 1.1,
    outline: [
      -29, -6, -16, -6, -5, -16, 1, -16, -2, -5, 10, -5, 33, 0, 12, 5, -19, 6, -29, 11, -24, 0,
    ],
    wing: [10, 0, -5, 16, -12, 16, -10, 6, -24, 3, -17, 0],
  },
];
const difficulties = {
  Easy: { damage: 0.6, interval: 1.35 },
  Normal: { damage: 1, interval: 1 },
  Hard: { damage: 1.4, interval: 0.75 },
};
let selectedPlane = 0;
let difficulty = "Normal";
