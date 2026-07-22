import { Game } from './core/Game.js';
import { Input } from './core/Input.js';
import { World } from './world/World.js';
import { Player } from './player/Player.js';
import { CameraRig } from './player/CameraRig.js';
import { initUI } from './ui/loading.js';
import { LandmarkInfoUI } from './ui/landmarkInfo.js';
import { Multiplayer } from './network/Multiplayer.js';
import { ViewModeUI } from './ui/viewMode.js';

const game = new Game(document.getElementById('app'));
const world = new World(game.scene);
const input = new Input();
const player = new Player(game.scene, world, input);
const rig = new CameraRig(game.camera, player);
player.rig = rig;
new ViewModeUI(rig);
const landmarkInfo = new LandmarkInfoUI(player, input, world);
const multiplayer = new Multiplayer(game.scene, player);

game.updatables.push(world, player, rig, landmarkInfo, multiplayer);
initUI(input, (session) => multiplayer.connect(session));
game.start();
