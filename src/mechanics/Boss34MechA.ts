import Phaser from "phaser";
import BossMechanic from "./BossMechanic";

export default class Boss34MechA extends BossMechanic {

    config = {
        id: "look-away-eye",
        name: "Doom Gaze",
        castTime: 1200,
        castDuration: 1200,
        cooldown: 2000,
        showCastBar: true,
        damage: 20,
        range: 0,
        width: 0,
    }

    bounds = this.scene.physics.world.bounds

    onCastStart() {
        //Randomize source location
        const spawnX = Phaser.Math.Between(this.bounds.x + 120, this.bounds.right - 120)
        const spawnY = Phaser.Math.Between(this.bounds.y + 120, this.bounds.bottom - 120)
        
        //Spawn source
        const source = this.scene.physics.add.sprite(spawnX, spawnY, "boss34-source")
        source.setScale(4)
        source.setOffset(0, 0)
        source.setAlpha(0)
        source.setCollideWorldBounds(true)

        this.scene.tweens.add({
            targets: source,
            alpha: { from: 0, to: 1},
            duration: 200,
            ease: "Back.Out",
            onComplete: () => {
                //Add lookaway icon
                const lookawayIcon = this.scene.add.sprite(spawnX, spawnY, "lookaway-icon")
                lookawayIcon.setOrigin(0.5, 0.5)
                lookawayIcon.setScale(1.5)
                lookawayIcon.setDepth(20)

                this.scene.time.delayedCall(this.config.castDuration - this.config.castTime, () => {
                    lookawayIcon.destroy()
                })
            }
        })

        //Check if looking at source
    }
}