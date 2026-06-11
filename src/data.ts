/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TileDefinition, PixelSprite, LevelBackground, LevelSave } from "./types";

// Base Color Palette for the 16-bit retro aesthetic
export const RETRO_PALETTE: Record<string, string> = {
  ".": "transparent",
  "k": "#141013", // Deep retro black
  "w": "#FFFFFF", // Pure white
  "g": "#48BC00", // Retro foliage green
  "G": "#106000", // Shadow green
  "l": "#94F028", // Lime/High light green
  "y": "#FCBC00", // Coin gold
  "Y": "#AC7C00", // Dark gold shadow
  "b": "#00A8F0", // Sky blue/Highlight blue
  "B": "#0020A0", // Deep blue
  "r": "#F83800", // Goomba reddish cap
  "R": "#980000", // Dark red
  "o": "#FC6400", // Shell orange / bright brick
  "O": "#AC2800", // Brick shadow
  "p": "#C07028", // Soil brown / light wood
  "P": "#60340C", // Soil dark brown
  "s": "#F8D4A4", // Light skin tan (Peach/Goomba cheeks)
  "S": "#B08048", // Tan shadow
  "e": "#8A949C", // Slate gray
  "E": "#4A545C", // Charcoal gray / armor
  "m": "#FC74B4", // Soft pink / highlight
  "M": "#BC3474", // Dark berry red / blush
  "c": "#40E0D0", // Cyan highlight
  "u": "#C8F4FC"  // Cloud tint
};

// 16x16 Pixel definitions for Tiles
export const DEFAULT_TILES: TileDefinition[] = [
  {
    id: "empty",
    name: "Eraser",
    isSolid: false,
    isCollectible: false,
    isBreakable: false,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      [
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        ".................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................"
      ]
    ]
  },
  {
    id: "grass_top",
    name: "Grass Block",
    isSolid: true,
    isCollectible: false,
    isBreakable: false,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      [
        "llllllllllllllll",
        "lggggggggggggggl",
        "gGGGGGGGGGGGGGGg",
        "gGppppppppppppGg",
        "gpPppppppppppPpG",
        "gPpPPPPPPPPPPpPp",
        "gppPKkppppKkPpPp",
        "gpPpPPPPPPPPpPpp",
        "gppPppppppppPpP.",
        "gPpPpKkKkKkPpPpp",
        "gppPpPPPPpPpPppp",
        "gpppPppppPpPpppp",
        "gppppPPPPpPppppp",
        "gpppppPppPpppppp",
        "gppppppppppppppp",
        "GGGGGGGGGGGGGGGG"
      ]
    ]
  },
  {
    id: "dirt",
    name: "Dirt Earth",
    isSolid: true,
    isCollectible: false,
    isBreakable: false,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      [
        "pPpppppppppppppP",
        "PppppppppppppppP",
        "ppPpPKkppppKkPpP",
        "pPpPpPPPPPPpPpPp",
        "ppPpPppppppPpPpp",
        "pPpPpPKkKkPpPpPp",
        "ppPpPpPPPPpPpPpp",
        "pPppPpPppPpPpppp",
        "ppppPppPpPpppppp",
        "pPppPppppPppppPp",
        "PPppppppppppppPP",
        "pPpPKkKkKkKkKkPp",
        "ppPpPPPPPPPPPpPp",
        "pPpPpppppppppPpP",
        "ppPpppppppppppPp",
        "pPPPPPPPPPPPPPPp"
      ]
    ]
  },
  {
    id: "stone",
    name: "Castle Stone",
    isSolid: true,
    isCollectible: false,
    isBreakable: false,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      [
        "ewwwwwwwwwwwwwwe",
        "weeeeeeeeeeeeeee",
        "weEeeeeeeeeeeeEe",
        "weeEEEEEEEEEEeEe",
        "weEeEeeeeeEeEeEe",
        "weeEeEeEeeEeEeEe",
        "weEeEeEEeEeEeEeG",
        "weeEeEeeEeEeEeeG",
        "weEeEeeEeEeEeeeG",
        "weeEeEeEeEeEeEeG",
        "weEeEeEeEeEeEeeG",
        "weeEeEeEeEeEeeeG",
        "weEeeEeEeEeeeeeG",
        "weeeeeeeeeeeeeeG",
        "eEEEEEEEEEEEEEEG",
        "GGGGGGGGGGGGGGGG"
      ]
    ]
  },
  {
    id: "question_block",
    name: "Question Block",
    isSolid: true,
    isCollectible: false,
    isBreakable: false, // Activated by player hit from below
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      // Frame 0: Yellow/Glowing with dynamic shine
      [
        "kkkkkkkkkkkkkkkk",
        "kyyyyyyyyyyyyyyk",
        "kyyyyyyyyyyyyyyk",
        "kyyyywwyyyyyyyky",
        "kyyywyywyyyyykyy",
        "kyykkkkkyyyyykyy",
        "kyyyykyyyyyykkyy",
        "kyyykyyyyyykkyyy",
        "kyykyyyyyykkyyyy",
        "kyykyyyyyykyyyyy",
        "kyyyyyyyyyyyyyyk",
        "kyykyyyyyyyyyyky",
        "kyykkkkkyyyyyyky",
        "kyyyyyyyyyyyyyyk",
        "kyyyyyyyyyyyyyyk",
        "kkkkkkkkkkkkkkkk"
      ],
      // Frame 1: Slightly offset highlights
      [
        "kkkkkkkkkkkkkkkk",
        "kyyyyyyyyyyyyyyk",
        "kyyyyyyyyyyyyyyk",
        "kyyyywwyyyyyyyky",
        "kyyywyywyyyyykyy",
        "kyykkkkkyyyyykyy",
        "kyyyykyyyyyykkyy",
        "kyyykyyyyyykkyyy",
        "kyykyyyyyykkyyyy",
        "kyykyyyyyykyyyyy",
        "kyyyyyyyyyyyyyyk",
        "kyykyyyyyyyyyyky",
        "kyykkkkkyyyyyyky",
        "kyyyyyyyyyyyyyyk",
        "kyyyyyyyyyyyyyyk",
        "kkkkkkkkkkkkkkkk"
      ]
    ]
  },
  {
    id: "empty_block",
    name: "Empty Metal",
    isSolid: true,
    isCollectible: false,
    isBreakable: false,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      [
        "kkkkkkkkkkkkkkkk",
        "kPPPPPPPPPPPPPPk",
        "kPppppppppppppPk",
        "kPpKkppppppKkPpR",
        "kPppppppPPppppPR",
        "kPppppPPPPPPppPR",
        "kPpppPPPPPPPPPpR",
        "kPpppPPPPPPPPPpR",
        "kPpppPPPPPPPPPpR",
        "kPpppPPPPPPPPPpR",
        "kPppppPPPPPPppPR",
        "kPppKkppPPppKkPR",
        "kPppppppppppppPR",
        "kPPPPPPPPPPPPPPk",
        "kkkkkkkkkkkkkkkk",
        "RRRRRRRRRRRRRRRR"
      ]
    ]
  },
  {
    id: "brick",
    name: "Clay Brick",
    isSolid: true,
    isCollectible: false,
    isBreakable: true,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      [
        "kkkkkkkkkkkkkkkk",
        "koooooooooooooOk",
        "koooooooooooooOk",
        "kOOkkOOOkkOOOkkk",
        "kkkkkkkkkkkkkkkk",
        "kooOkoooOkoooOOk",
        "kooOkoooOkoooOOk",
        "kkkkkOOOkkkkkOOO",
        "kkkkkkkkkkkkkkkk",
        "koooooooooooooOk",
        "koooooooooooooOk",
        "kOOkkOOOkkOOOkkk",
        "kkkkkkkkkkkkkkkk",
        "kooOkoooOkoooOOk",
        "kooOkoooOkoooOOk",
        "kkkkkkkkkkkkkkkk"
      ]
    ]
  },
  {
    id: "coin",
    name: "Golden Coin",
    isSolid: false,
    isCollectible: true,
    isBreakable: false,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      // Frame 0: Wide Gold
      [
        "......kkkk......",
        "....kkyyyykk....",
        "...kyywwyyyyy...",
        "..kyywyyyyyyy...",
        "..kyywyykkkyy...",
        ".kyywyykkkyyyy..",
        ".kyywyykkkyyyy..",
        ".kyywyykkkyyyy..",
        ".kyywyykkkyyyy..",
        ".kyywyykkkyyyy..",
        "..kyywyykkkyy...",
        "..kyywyyyyyyy...",
        "...kyywwyyyyy...",
        "....kkyyyykk....",
        "......kkkk......",
        "................"
      ],
      // Frame 1: Thin spinner Gold
      [
        "......kkkk......",
        ".....kkyykk.....",
        "....kyywwyyy....",
        "....kyywyyyy....",
        "....kyywkkyy....",
        "....kyywkkyy....",
        "....kyywkkyy....",
        "....kyywkkyy....",
        "....kyywkkyy....",
        "....kyywkkyy....",
        "....kyywkkyy....",
        "....kyywyyyy....",
        "....kyywwyyy....",
        ".....kkyykk.....",
        "......kkkk......",
        "................"
      ]
    ]
  },
  {
    id: "wood_bridge",
    name: "Wood Bridge",
    isSolid: true,
    isCollectible: false,
    isBreakable: false,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      [
        "kkkkkkkkkkkkkkkk",
        "pppppppppppppppp",
        "pppppppppppppppp",
        "pppppppppppppppp",
        "pppppppppppppppp",
        "pppppppppppppppp",
        "PPPPPPPPPPPPPPPP",
        "................",
        "................",
        "..e..........e..",
        "..E..........E..",
        "..e..........e..",
        "..E..........E..",
        "..e..........e..",
        "..E..........E..",
        "..e..........e.."
      ]
    ]
  },
  {
    id: "cloud",
    name: "Happy Cloud",
    isSolid: false, // player can walk through clouds or jump through them
    isCollectible: false,
    isBreakable: false,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      [
        "......kkkkkk....",
        "....kkwwuuuuwkk.",
        "..kkwwuuuuuuuuwk",
        ".kwwuuuukkuuuuuk",
        "kwwuuukkkwwkuuuu",
        "kwuuukkMwwwuukkk",
        "kwuuukMwwwwkkwkk",
        "kwuukMwwwwkkwwuk",
        "kwwkMwwwkkwwwwwk",
        ".kkMwwkkwwwwwkk.",
        "..kMwwwuuuuwk...",
        "...kMuuuuuwk....",
        "....kkkkkkk.....",
        "................",
        "................",
        "................"
      ]
    ]
  },
  {
    id: "pipe_tl",
    name: "Pipe Top-L",
    isSolid: true,
    isCollectible: false,
    isBreakable: false,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      [
        "kkkkkkkkkkkkkkkk",
        "kllllllllllllllG",
        "klggggggggggggGG",
        "klglggggggggggGG",
        "klglglggggggggGG",
        "klglglglggggggGG",
        "klglglglggGGggGG",
        "klglglglggGGggGG",
        "klglglglggGGggGG",
        "klglglglggGGggGG",
        "klglglglggGGggGG",
        "klglglglggGGggGG",
        "klglglglggGGggGG",
        "klglglglggGGggGG",
        "kkkkkkkkkkkkkkkk",
        "......kkkk......"
      ]
    ]
  },
  {
    id: "pipe_tr",
    name: "Pipe Top-R",
    isSolid: true,
    isCollectible: false,
    isBreakable: false,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      [
        "kkkkkkkkkkkkkkkk",
        "lllllllllllllllG",
        "lggggggggggggGGG",
        "ggggggggggggGGGG",
        "gggggggggggGGGGG",
        "ggggggggggGGGGGG",
        "gggggGGggGGGGGGG",
        "gggggGGggGGGGGGG",
        "gggggGGggGGGGGGG",
        "gggggGGggGGGGGGG",
        "gggggGGggGGGGGGG",
        "gggggGGggGGGGGGG",
        "gggggGGggGGGGGGG",
        "gggggGGggGGGGGGG",
        "kkkkkkkkkkkkkkkk",
        "......kkkk......"
      ]
    ]
  },
  {
    id: "pipe_bl",
    name: "Pipe Body-L",
    isSolid: true,
    isCollectible: false,
    isBreakable: false,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      [
        "......kkkk......",
        "......klgG......",
        "......klgg......",
        "......klgg......",
        "......klgg......",
        "......klgg......",
        "......klgg......",
        "......klgg......",
        "......klgG......",
        "......klgG......",
        "......klgG......",
        "......klgG......",
        "......klgG......",
        "......klgG......",
        "......klgG......",
        "......klgG......"
      ]
    ]
  },
  {
    id: "pipe_br",
    name: "Pipe Body-R",
    isSolid: true,
    isCollectible: false,
    isBreakable: false,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      [
        "......kkkk......",
        "......gGGG......",
        "......GGGG......",
        "......GGGG......",
        "......GGGG......",
        "......GGGG......",
        "......GGGG......",
        "......GGGG......",
        "......gGGG......",
        "......gGGG......",
        "......gGGG......",
        "......gGGG......",
        "......gGGG......",
        "......gGGG......",
        "......gGGG......",
        "......gGGG......"
      ]
    ]
  },
  {
    id: "climb_vine",
    name: "Climb Vine",
    isSolid: false,
    isCollectible: false,
    isBreakable: false,
    isClimbable: true,
    palette: RETRO_PALETTE,
    frames: [
      [
        "......kkkk......",
        ".....klgGkk.....",
        "....kllggGGk....",
        "....klggggGGk...",
        "....klggggGGk...",
        ".....klgGGk.....",
        "......kkkk......",
        ".....klgGkk.....",
        "....kllggGGk....",
        "....klggggGGk...",
        "....klggggGGk...",
        ".....klgGGk.....",
        "......kkkk......",
        ".....klgGkk.....",
        "....kllggGGk....",
        "....klggggGGk..."
      ]
    ]
  },
  {
    id: "flagpole",
    name: "Goal Flag",
    isSolid: false,
    isCollectible: false,
    isBreakable: false,
    isClimbable: false,
    palette: RETRO_PALETTE,
    frames: [
      [
        "......kkkk......",
        ".....krrwwk.....",
        "....krrrwwGk....",
        "....krrrwwGk....",
        "....krrrwwGk....",
        ".....kGGkkk.....",
        "......eE........",
        "......eE........",
        "......eE........",
        "......eE........",
        "......eE........",
        "......eE........",
        "......eE........",
        "......eE........",
        "......eE........",
        "......eE........"
      ]
    ]
  }
];

// Cute Monsters Pixel Design Templates
export const DEFAULT_MONSTERS: PixelSprite[] = [
  {
    name: "Mushy Goomba",
    type: "mushy",
    primaryColor: "#C07028",
    palette: RETRO_PALETTE,
    behavior: {
      speed: 1.2,
      jumpOnStomp: true,
      lethalToTouch: true,
      bounceOffWalls: true,
      flyMode: false,
      scaredOfFacing: false
    },
    frames: [
      // Frame 0: Waddling Left Foot forward
      [
        "......kkkk......",
        "....kkppppkk....",
        "...kpppsssspk...",
        "..kpppsssssskk..",
        ".kppppkwwkwpppk.",
        ".kppppkwwkwpppk.",
        "kpppppssskkspppk",
        "kpppppsssssssppk",
        "kpppppsssssssppk",
        "kppkwwkkkkwwkppk",
        ".kkwwsskksswwkk.",
        "..kssssssssssk..",
        "...kkkkkkkkkk...",
        "....kEekkkeEk...",
        "....keEkkkeEk...",
        ".....kk...kk...."
      ],
      // Frame 1: Waddling Right Foot forward
      [
        "......kkkk......",
        "....kkppppkk....",
        "...kpppsssspk...",
        "..kpppsssssskk..",
        ".kppppkwwkwpppk.",
        ".kppppkwwkwpppk.",
        "kpppppssskkspppk",
        "kpppppsssssssppk",
        "kpppppsssssssppk",
        "kppkwwkkkkwwkppk",
        ".kkwwsskksswwkk.",
        "..kssssssssssk..",
        "...kkkkkkkkkk...",
        ".....kEekkEek...",
        ".....keEkeEkk...",
        ".....kk..kk....."
      ]
    ]
  },
  {
    name: "Shellie Koopa",
    type: "shellie",
    primaryColor: "#FC6400",
    palette: RETRO_PALETTE,
    behavior: {
      speed: 1.5,
      jumpOnStomp: true, // Turns into a shell on stomp!
      lethalToTouch: true,
      bounceOffWalls: true,
      flyMode: false,
      scaredOfFacing: false
    },
    frames: [
      // Frame 0: Cheerful turtle walking
      [
        ".....kkkkkk.....",
        "....kyyyyyykk...",
        "...kyywwkkwwykk...",
        "..kyywkkkwwykkk.",
        "..kyywwkkwwykks.",
        "..kyyyyyyyyykkss",
        "..kyykwwykkkkyys",
        "..kkyyyykkkkyykk",
        "....kkooookkoo..",
        "...kooooooooook.",
        "..kooooowwwwoo..",
        ".koooooowkwwook.",
        ".koooooowwwwooo.",
        "..kkkkwwkkwwkk..",
        ".....kEekkeEk...",
        ".....kkk..kkk..."
      ],
      // Frame 1: Cheerful turtle alternate walk
      [
        ".....kkkkkk.....",
        "....kyyyyyykk...",
        "...kyywwkkwwykk...",
        "..kyywkkkwwykkk.",
        "..kyywwkkwwykks.",
        "..kyyyyyyyyykkss",
        "..kyykwwykkkkyys",
        "..kkyyyykkkkyykk",
        "....kkooookkoo..",
        "...kooooooooook.",
        "..kooooowwwwoo..",
        ".koooooowkwwook.",
        ".koooooowwwwooo.",
        "..kkkkwwkkwwkk..",
        "......kEkkeEk...",
        ".....kkk..kk...."
      ]
    ]
  },
  {
    name: "Beetly Spike",
    type: "beetly",
    primaryColor: "#4A545C",
    palette: RETRO_PALETTE,
    behavior: {
      speed: 1.8,
      jumpOnStomp: false, // Cannot stomp spike! Player gets hurt/bounced off
      lethalToTouch: true,
      bounceOffWalls: true,
      flyMode: false,
      scaredOfFacing: false
    },
    frames: [
      // Frame 0
      [
        "......kkkk......",
        "....kkEEeEkk....",
        "...kEEeEEeEEk...",
        "..kEEeEwewEeEE..",
        ".kEEeEeeEeeEeEEk",
        ".kEEeEeeEeEeeEEk",
        "kEEEEEEEEEEEEEeE",
        "kEEEEEEEEEEEEEeE",
        "kEEwEkkkkkkEEwEe",
        "kEEwwkkkkkkEEwwE",
        ".kEewwkkkkEewwE.",
        "..kkkkkkkkkkkk..",
        "....kk....kk....",
        "....kEkk..eEkk..",
        "....kEEk..eeEk..",
        ".....kk....kk..."
      ],
      // Frame 1
      [
        "......kkkk......",
        "....kkEEeEkk....",
        "...kEEeEEeEEk...",
        "..kEEeEwewEeEE..",
        ".kEEeEeeEeeEeEEk",
        ".kEEeEeeEeEeeEEk",
        "kEEEEEEEEEEEEEeE",
        "kEEEEEEEEEEEEEeE",
        "kEEwEkkkkkkEEwEe",
        "kEEwwkkkkkkEEwwE",
        ".kEewwkkkkEewwE.",
        "..kkkkkkkkkkkk..",
        ".....kk..kk.....",
        "....kEkk.eEkk...",
        "....kkk..kkk...."
      ]
    ]
  },
  {
    name: "Sooky Ghost",
    type: "sooky",
    primaryColor: "#FFFFFF",
    palette: RETRO_PALETTE,
    behavior: {
      speed: 0.8,
      jumpOnStomp: false, // Ghost is spectral! Stomp does nothing (hurts player or passes through)
      lethalToTouch: true,
      bounceOffWalls: false,
      flyMode: true,
      scaredOfFacing: true
    },
    frames: [
      // Frame 0: Laughing open face (when player faces away)
      [
        "......kkkkkk....",
        "....kkwwuuuuwkk.",
        "..kkwwuuuuuuuuwk",
        ".kwwuuuukkuuuuuk",
        "kwwuuukMwwwMuuuu",
        "kwuuukkMwwwMuukkk",
        "kwuuukMwwwwMkwkk",
        "kwuukMwwwwwwMwwk",
        "kwwkMwwkkkwwMwwk",
        ".kkMwwkkwwMwMkk.",
        "..kMwwkkwwMwK...",
        "...kMwwwwwwH....",
        "....kkkkkkk.....",
        "................",
        "................",
        "................"
      ],
      // Frame 1: Shy/Hiding cover cheeks (when player faces towards)
      [
        "......kkkkkk....",
        "....kkwwuuuuwkk.",
        "..kkwwuuuuuuuuwk",
        ".kwwuuuukkuuuuuk",
        "kwwuuukkkMkkkkku",
        "kwuuukkMwwMkwuuu",
        "kwuuukMwwwwMkwwk",
        "kwuukMwwwwwwMwwk",
        "kwwkkwwkkkwwkwwk",
        ".kwwMwwkkwwMwwk.",
        "..kwwMwwwwMwwk..",
        "...kkkkkkkkkk...",
        "................",
        "................",
        "................",
        "................"
      ]
    ]
  }
];

// High-fidelity Shell Sprites for Koopa shells
export const SHELL_SPRITE = [
  "......kkkkk.....",
  "....kkoooookk...",
  "...koooowwwoook.",
  "..koooowkkwwookk",
  ".koooowkkkwwookk",
  "kooooowkkwwookkk",
  "koooooowwookkkss",
  "koooooooooooksss",
  "koooooooooooksss",
  ".kooooooooookkk.",
  "..koooooooook...",
  "...kkoooookk....",
  ".....kkkkk......",
  "................",
  "................",
  "................"
];

// Beautiful pre-drawn 16-bit Player Sprites for our hero "Plucky Dino"!
export const PLAYER_SPRITE: Record<string, string[][]> = {
  idle: [
    [
      "....PPPPPPPP....",
      "...PPPPPPPPPP...",
      "..PPPPPPPPPPPPP.",
      ".PPppppppppppPP.",
      ".PppppssssssppP.",
      ".PskkkksskkkksP.",
      ".sksPwskksPwsks.",
      ".sksMssssssMsks.",
      ".SskkkksskkkksS.",
      "..ssssssssssss..",
      "...skkkkkkkks...",
      "..sskkkkkkkkss..",
      "..SskkkkkkkkSs..",
      "...eeee..eeee...",
      "...eEee..eEee...",
      "...kkk....kkk..."
    ]
  ],
  walk0: [
    [
      "....PPPPPPPP....",
      "...PPPPPPPPPP...",
      "..PPPPPPPPPPPPP.",
      ".PPppppppppppPP.",
      ".PppppssssssppP.",
      ".PskkkksskkkksP.",
      ".sksPwskksPwsks.",
      ".sksMssssssMsks.",
      ".SskkkksskkkksS.",
      "..ssssssssssss..",
      "...skkkkkkkks...",
      "..sskkkkkkkkss..",
      "..SskkkkkkkkSs..",
      "...eEee...eee...",
      "...eE.....eE....",
      "...kk......kk..."
    ]
  ],
  walk1: [
    [
      "....PPPPPPPP....",
      "...PPPPPPPPPP...",
      "..PPPPPPPPPPPPP.",
      ".PPppppppppppPP.",
      ".PppppssssssppP.",
      ".PskkkksskkkksP.",
      ".sksPwskksPwsks.",
      ".sksMssssssMsks.",
      ".SskkkksskkkksS.",
      "..ssssssssssss..",
      "...skkkkkkkks...",
      "..sskkkkkkkkss..",
      "..SskkkkkkkkSs..",
      "...eee...eeeE...",
      "....eE.....eE...",
      "....kk......kk.."
    ]
  ],
  jump: [
    [
      "...PPPPPPPP.....",
      "..PPPPPPPPPP....",
      ".PPPPPPPPPPPPP..",
      "PPppppppppppPP..",
      "PppppssssssppP..",
      "PskkkksskkkksP..",
      "sksPwskksPwsks..",
      "sksMssssssMsks..",
      "SskkkksskkkksS..",
      ".ssssssssssss...",
      "..skkkkkkkks....",
      ".sskkkkkkkkss...",
      "ss..kk..kk..ss..",
      "....ee..ee......",
      "....eE..eE......",
      "....kk..kk......"
    ]
  ],
  climb: [
    [
      "....PPPPPPPP....",
      "...PPPPPPPPPP...",
      "..PPPPPPPPPPPPP.",
      ".PPppppppppppPP.",
      ".PppppppppppPpP.",
      ".PppppppppppPpP.",
      ".PPPPPPPPPPPPP..",
      ".PPPPPPPPPPPPP..",
      "..PPPPPPPPPP....",
      "...skkkkkkkks...",
      "..sskkkkkkkkss..",
      "..SskkkkkkkkSs..",
      "...eeEEeeEEee...",
      "...eee....eee...",
      "....ee....ee....",
      "....kk....kk...."
    ]
  ]
};

// Help tutorials and presets for the level designer
export const LEVEL_PRESETS: Record<string, LevelSave> = {
  starter: {
    name: "Classic Overworld",
    background: "hills",
    grid: [
      /* 15 rows, 60 cols */
      // 0
      Array(60).fill("empty"),
      Array(60).fill("empty"),
      Array(60).fill("empty"),
      Array(60).fill("empty"),
      Array(60).fill("empty"),
      // 5
      Array(60).fill("empty"),
      Array(60).fill("empty"),
      Array(60).fill("empty"),
      Array(60).fill("empty"),
      Array(60).fill("empty"),
      // 10
      Array(60).fill("empty"),
      Array(60).fill("empty"),
      Array(60).fill("empty"),
      Array(60).fill("empty"),
      Array(60).fill("empty")
    ],
    sprites: [
      { type: "mushy", gridX: 12, gridY: 11 },
      { type: "shellie", gridX: 25, gridY: 11 },
      { type: "beetly", gridX: 34, gridY: 11 },
      { type: "sooky", gridX: 42, gridY: 4 }
    ]
  }
};

// Initial setup helper for map dimensions
export const MAP_ROWS = 14;
export const MAP_COLS = 50;
export const TILE_SIZE = 32;

// Initialize Starter Grid elegantly (Classic Overworld)
export function generateStarterGrid(): string[][] {
  const grid: string[][] = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const row: string[] = [];
    for (let c = 0; c < MAP_COLS; c++) {
      // Bottomless Pit boundaries
      const isGap1 = c === 14 || c === 15;
      const isGap2 = c === 34 || c === 35;

      if (r === MAP_ROWS - 1) {
        if (isGap1 || isGap2) row.push("empty");
        else row.push("dirt");
      } else if (r === MAP_ROWS - 2) {
        if (isGap1 || isGap2) row.push("empty");
        else row.push("grass_top");
      } else {
        // Elements placement
        // First set of question and brick blocks (cols 6-11)
        if (r === MAP_ROWS - 5 && c === 6) row.push("brick");
        else if (r === MAP_ROWS - 5 && c === 7) row.push("question_block");
        else if (r === MAP_ROWS - 5 && c === 8) row.push("brick");
        else if (r === MAP_ROWS - 5 && c === 9) row.push("question_block");
        else if (r === MAP_ROWS - 5 && c === 10) row.push("brick");
        else if (r === MAP_ROWS - 6 && (c === 7 || c === 9)) row.push("coin");
        
        // First Green Pipe (cols 12-13)
        else if (r === MAP_ROWS - 4 && c === 12) row.push("pipe_tl");
        else if (r === MAP_ROWS - 4 && c === 13) row.push("pipe_tr");
        else if (r === MAP_ROWS - 3 && c === 12) row.push("pipe_bl");
        else if (r === MAP_ROWS - 3 && c === 13) row.push("pipe_br");
        
        // Safety / Hover steps over first pit (cols 14-15)
        else if (r === MAP_ROWS - 5 && c === 14) row.push("cloud");
        else if (r === MAP_ROWS - 6 && c === 14) row.push("coin");
        else if (r === MAP_ROWS - 7 && c === 15) row.push("cloud");
        else if (r === MAP_ROWS - 8 && c === 15) row.push("coin");

        // Staircase of stone leading down (cols 17-20)
        else if (c === 17 && r === MAP_ROWS - 3) row.push("stone");
        else if (c === 18 && (r === MAP_ROWS - 3 || r === MAP_ROWS - 4)) row.push("stone");
        else if (c === 19 && (r === MAP_ROWS - 3 || r === MAP_ROWS - 4 || r === MAP_ROWS - 5)) row.push("stone");
        else if (c === 20 && (r === MAP_ROWS - 3 || r === MAP_ROWS - 4 || r === MAP_ROWS - 5 || r === MAP_ROWS - 6)) row.push("stone");

        // Wood suspension bridges with a coin above (cols 21-23)
        else if (r === MAP_ROWS - 6 && (c === 21 || c === 22 || c === 23)) row.push("wood_bridge");
        else if (r === MAP_ROWS - 7 && (c === 21 || c === 22 || c === 23)) row.push("coin");

        // Climbing Vine sequence & Sky island (cols 24-26)
        else if (r === MAP_ROWS - 5 && c === 25) row.push("brick"); // Ground trigger block
        else if (c === 25 && r >= MAP_ROWS - 9 && r <= MAP_ROWS - 6) row.push("climb_vine");
        else if (r === MAP_ROWS - 10 && (c === 24 || c === 25 || c === 26)) row.push("cloud"); // Sky Cloud platform
        else if (r === MAP_ROWS - 11 && (c === 24 || c === 25 || c === 26)) row.push("coin"); // Sky Coins!

        // Tall Pipe (cols 27-28)
        else if (r === MAP_ROWS - 5 && c === 27) row.push("pipe_tl");
        else if (r === MAP_ROWS - 5 && c === 28) row.push("pipe_tr");
        else if (r === MAP_ROWS - 4 && c === 27) row.push("pipe_bl");
        else if (r === MAP_ROWS - 4 && c === 28) row.push("pipe_br");
        else if (r === MAP_ROWS - 3 && c === 27) row.push("pipe_bl");
        else if (r === MAP_ROWS - 3 && c === 28) row.push("pipe_br");
        else if (r === MAP_ROWS - 7 && (c === 27 || c === 28)) row.push("coin");

        // Elevated grassy mesa (cols 29-32)
        else if (c >= 29 && c <= 32 && (r === MAP_ROWS - 3 || r === MAP_ROWS - 4)) row.push("dirt");
        else if (c >= 29 && c <= 32 && r === MAP_ROWS - 5) row.push("grass_top");
        else if (r === MAP_ROWS - 6 && (c === 30 || c === 31)) row.push("coin");

        // Safety wooden planks inside second pit gap (cols 34-35)
        else if (r === MAP_ROWS - 3 && c === 34) row.push("wood_bridge");
        else if (r === MAP_ROWS - 4 && c === 34) row.push("coin");
        else if (r === MAP_ROWS - 6 && c === 35) row.push("cloud");
        else if (r === MAP_ROWS - 7 && c === 35) row.push("coin");

        // Stairway to Flagpole (cols 37-41)
        else if (c === 37 && r === MAP_ROWS - 3) row.push("stone");
        else if (c === 38 && (r === MAP_ROWS - 3 || r === MAP_ROWS - 4)) row.push("stone");
        else if (c === 39 && (r === MAP_ROWS - 3 || r === MAP_ROWS - 4 || r === MAP_ROWS - 5)) row.push("stone");
        else if (c === 41 && (r === MAP_ROWS - 3 || r === MAP_ROWS - 4 || r === MAP_ROWS - 5 || r === MAP_ROWS - 6)) row.push("stone");

        // Tall Flagpole Base & Pole lines
        else if (c === 43 && r >= MAP_ROWS - 6 && r <= MAP_ROWS - 3) row.push("flagpole");

        // Gorgeous Ending Castle Wall (cols 45-49)
        else if (c === 45 && r >= MAP_ROWS - 5 && r <= MAP_ROWS - 3) row.push("stone");
        else if (c === 46 && r >= MAP_ROWS - 6 && r <= MAP_ROWS - 3) row.push("stone");
        else if (c === 47 && r >= MAP_ROWS - 5 && r <= MAP_ROWS - 3) row.push("stone");
        else if (c === 48 && r >= MAP_ROWS - 6 && r <= MAP_ROWS - 3) row.push("stone");
        else if (c === 49 && r >= MAP_ROWS - 7 && r <= MAP_ROWS - 3) row.push("stone");

        // Background decorative clouds
        else if (r === 2 && c === 5) row.push("cloud");
        else if (r === 3 && c === 18) row.push("cloud");
        else if (r === 2 && c === 32) row.push("cloud");
        else if (r === 4 && c === 42) row.push("cloud");
        else row.push("empty");
      }
    }
    grid.push(row);
  }
  return grid;
}

// Generate Subterranean Cave (High Complexity Cave Map)
export function generateCaveGrid(): string[][] {
  const grid: string[][] = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const row: string[] = [];
    for (let c = 0; c < MAP_COLS; c++) {
      // Subterranean Pitfalls
      const isGap = c === 20 || c === 21 || c === 22 || c === 38 || c === 39;

      // Cavern Ceiling Stalactites pattern
      const isCeilingStalactite = r === 0 || (r === 1 && c % 4 === 0);

      if (isCeilingStalactite && c < 44) {
        row.push("stone");
      } else if (r === MAP_ROWS - 1) {
        if (isGap) row.push("empty");
        else row.push("stone");
      } else {
        // Elements placement
        // Sub-Cave pipeline entrance (cols 6-7)
        if (r === MAP_ROWS - 3 && c === 6) row.push("pipe_tl");
        else if (r === MAP_ROWS - 3 && c === 7) row.push("pipe_tr");
        else if (r === MAP_ROWS - 2 && c === 6) row.push("pipe_bl");
        else if (r === MAP_ROWS - 2 && c === 7) row.push("pipe_br");

        // Question block corridor on elevated ledges (cols 9-11)
        else if (r === MAP_ROWS - 4 && (c === 9 || c === 11)) row.push("stone");
        else if (r === MAP_ROWS - 4 && c === 10) row.push("question_block");
        else if (r === MAP_ROWS - 5 && c === 10) row.push("coin");

        // Breakable Brick ceiling with secret coins above (cols 12-15)
        else if (r === MAP_ROWS - 6 && (c === 12 || c === 13 || c === 14 || c === 15)) row.push("brick");
        else if (r === MAP_ROWS - 7 && (c === 12 || c === 13 || c === 14 || c === 15)) row.push("coin");

        // Raised stone barricade and climb vine (cols 16-19)
        else if (c === 17 && r === MAP_ROWS - 2) row.push("stone");
        else if (c === 18 && (r === MAP_ROWS - 2 || r === MAP_ROWS - 3)) row.push("stone");
        else if (c === 18 && r >= MAP_ROWS - 8 && r <= MAP_ROWS - 4) row.push("climb_vine");
        else if (r === MAP_ROWS - 9 && c === 18) row.push("cloud");
        else if (r === MAP_ROWS - 10 && c === 18) row.push("coin");

        // Suspension Wood Bridge plank over cavern pit (cols 20-22)
        else if (r === MAP_ROWS - 5 && c === 21) row.push("wood_bridge");
        else if (r === MAP_ROWS - 6 && c === 21) row.push("coin");

        // Dark tight corridor (cols 24-29) - Roof blocks create a tunnel
        else if (r === MAP_ROWS - 6 && (c >= 24 && c <= 29)) row.push("stone");
        else if (r === MAP_ROWS - 2 && c === 26) row.push("stone"); // little block bump
        else if (r === MAP_ROWS - 3 && c === 26) row.push("question_block"); 

        // Climb vine sequence & Floating Cloud steps (cols 30-35)
        else if (c === 32 && r >= MAP_ROWS - 10 && r <= MAP_ROWS - 2) row.push("climb_vine");
        else if (r === MAP_ROWS - 7 && (c === 30 || c === 31)) row.push("cloud");
        else if (r === MAP_ROWS - 7 && (c === 33 || c === 34)) row.push("cloud");
        else if (r === MAP_ROWS - 8 && (c === 31 || c === 33)) row.push("coin");

        // Steep Stone Stile stairs (cols 36-37)
        else if (c === 36 && r === MAP_ROWS - 2) row.push("stone");
        else if (c === 37 && (r === MAP_ROWS - 2 || r === MAP_ROWS - 3)) row.push("stone");

        // High stakes gap cloud steps (cols 38-39)
        else if (r === MAP_ROWS - 5 && c === 38) row.push("cloud");
        else if (r === MAP_ROWS - 6 && c === 38) row.push("coin");
        else if (r === MAP_ROWS - 3 && c === 39) row.push("wood_bridge");

        // Flagpole exit
        else if (c === 41 && r >= MAP_ROWS - 5 && r <= MAP_ROWS - 2) row.push("flagpole");

        // Castle wall (cols 43-49)
        else if (c >= 43 && c <= 49 && (r === MAP_ROWS - 2 || r === MAP_ROWS - 3 || r === MAP_ROWS - 4)) row.push("stone");
        else if (c === 45 && r === MAP_ROWS - 5) row.push("stone");
        else if (c === 47 && r === MAP_ROWS - 5) row.push("stone");
        else row.push("empty");
      }
    }
    grid.push(row);
  }
  return grid;
}

// Generate Sky Castle (High suspension bridges, bottomless pit, fortress walls)
export function generateCastleGrid(): string[][] {
  const grid: string[][] = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const row: string[] = [];
    for (let c = 0; c < MAP_COLS; c++) {
      // Almost entirely bottomless pit except pillars and entry/exit zones
      const isEntryFloor = c >= 0 && c <= 4;
      const isPillar1 = c === 14 || c === 15 || c === 16;
      const isPillar2 = c === 28 || c === 29 || c === 30;
      const isExitFloor = c >= 42 && c <= 49;

      if (r === MAP_ROWS - 1) {
        if (isEntryFloor || isPillar1 || isPillar2 || isExitFloor) row.push("stone");
        else row.push("empty");
      } else if (r === MAP_ROWS - 2) {
        if (isEntryFloor || isPillar1 || isPillar2 || isExitFloor) row.push("stone");
        else row.push("empty");
      } else {
        // High suspension bridges over the bottomless pits
        if (r === MAP_ROWS - 3 && (c >= 5 && c <= 11)) row.push("wood_bridge");
        else if (r === MAP_ROWS - 4 && (c === 7 || c === 9)) row.push("coin");
        
        // Pillar 1 fortress setup with questions and tiles
        else if (isPillar1 && r === MAP_ROWS - 3) row.push("stone");
        else if (c === 15 && r === MAP_ROWS - 6) row.push("question_block");
        else if (c === 14 && r === MAP_ROWS - 6) row.push("brick");
        else if (c === 16 && r === MAP_ROWS - 6) row.push("brick");
        else if (r === MAP_ROWS - 7 && (c === 14 || c === 15 || c === 16)) row.push("coin");

        // Small floating jump planks over absolute abyss (cols 17-27)
        else if (r === MAP_ROWS - 4 && c === 18) row.push("wood_bridge");
        else if (r === MAP_ROWS - 5 && c === 21) row.push("wood_bridge");
        else if (r === MAP_ROWS - 4 && c === 24) row.push("wood_bridge");
        else if (r === MAP_ROWS - 6 && (c === 18 || c === 21 || c === 24)) row.push("coin");

        // High cloud steps segment (cols 25-27)
        else if (r === MAP_ROWS - 7 && (c === 26 || c === 27)) row.push("cloud");
        else if (r === MAP_ROWS - 8 && (c === 26 || c === 27)) row.push("coin");

        // Pillar 2 high security outpost
        else if (isPillar2 && r === MAP_ROWS - 3) row.push("stone");
        else if (c === 29 && r === MAP_ROWS - 5) row.push("question_block");
        else if (r === MAP_ROWS - 6 && c === 29) row.push("coin");

        // High castle arch bridges (cols 31-41)
        else if (r === MAP_ROWS - 4 && (c >= 31 && c <= 37)) row.push("wood_bridge");
        else if (r === MAP_ROWS - 5 && (c === 33 || c === 34 || c === 35)) row.push("coin");

        // Castle final staircase ascent
        else if (c === 39 && r === MAP_ROWS - 3) row.push("stone");
        else if (c === 40 && (r === MAP_ROWS - 3 || r === MAP_ROWS - 4)) row.push("stone");
        else if (c === 41 && (r === MAP_ROWS - 3 || r === MAP_ROWS - 4 || r === MAP_ROWS - 5)) row.push("stone");

        // Magnificent Goal Flags!
        else if (c === 43 && r >= MAP_ROWS - 8 && r <= MAP_ROWS - 3) row.push("flagpole");

        // Bowser style Stone Battlements castle exit (cols 45-49)
        else if (c >= 45 && c <= 49 && (r === MAP_ROWS - 3 || r === MAP_ROWS - 4 || r === MAP_ROWS - 5)) row.push("stone");
        else if (c === 46 && r === MAP_ROWS - 6) row.push("stone");
        else if (c === 48 && r === MAP_ROWS - 6) row.push("stone");
        else if (r === 3 && c === 12) row.push("cloud");
        else if (r === 2 && c === 36) row.push("cloud");
        else row.push("empty");
      }
    }
    grid.push(row);
  }
  return grid;
}

// Generate simple Flat grassland
export function generateEmptyGrid(): string[][] {
  const grid: string[][] = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const row = [];
    for (let c = 0; c < MAP_COLS; c++) {
      if (r === MAP_ROWS - 1) row.push("dirt");
      else if (r === MAP_ROWS - 2) row.push("grass_top");
      else row.push("empty");
    }
    grid.push(row);
  }
  return grid;
}

