import Phaser from "phaser";
import BossMechanic from "./BossMechanic";

export default class Boss34MechA extends BossMechanic {

    config = {
        id: "look-away-eye",
        name: "Evil Gaze",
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
                const lookawayIcon = this.scene.add.sprite(spawnX, spawnY - 40, "lookaway-icon")
                lookawayIcon.setOrigin(0.5, 0.5)
                lookawayIcon.setScale(1.5)
                lookawayIcon.setDepth(20)

                this.scene.time.delayedCall(this.config.castDuration, () => {
                    lookawayIcon.destroy()
                })
            }
        })

        //Check if looking at source
        this.scene.time.delayedCall(this.config.castTime, () => {
            if (!this.active || !this.boss) {
                source.destroy()
                return
            }

            const playerAngle = Phaser.Math.Angle.Between(this.player.x, this.player.y, source.x, source.y)
            const playerRotation = Math.atan2(this.player.facing.y, this.player.facing.x)
            const angleDifference = Phaser.Math.Angle.Wrap(playerAngle - playerRotation)
        
            if (Math.abs(angleDifference) < Phaser.Math.DegToRad(90)) {
                //Player is looking at the source, apply damage
                this.player.takeDamage(this.config.damage)
            }

            this.scene.tweens.add({
                targets: source,
                alpha: { from: 1, to: 0},
                duration: 400,
                ease: "Back.In",
                onComplete: () => {
                    source.destroy()
                }
            })
        })
    }
}