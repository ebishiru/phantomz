import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import WallIndicator from "../entities/WallIndicator";

export default class Boss33MechC extends BossMechanic {

    config = {
        id: "one-wave-minion-four-directions",
        name: "Impling Thievery",
        castTime: 1600,
        castDuration: 2000,
        cooldown: 3000,
        showCastBar: false,
        damage: 20,
        range: 0,
        width: 0,
    }

    bounds = this.scene.physics.world.bounds

    indicators: WallIndicator[] = []
    minions: Phaser.Physics.Arcade.Sprite[] = []

    onCastStart() {
    }
}