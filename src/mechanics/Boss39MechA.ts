import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import DonutTelegraph from "../entities/DonutTelegraph";

export default class Boss39MechA extends BossMechanic {

    config = {
        id: "look-away-eye-safety-circle",
        name: "Doom Gaze",
        castTime: 1400,
        castDuration: 1400,
        cooldown: 2000,
        showCastBar: true,
        damage: 20,
        range: 0,
        width: 0,
    }

    bounds = this.scene.physics.world.bounds
    innerRadius = 40
    outerRadius = 600

    onCastStart() {
        //Randomize source location
        const spawnX = Phaser.Math.Between(this.bounds.x + 60, this.bounds.right - 60)
        const spawnY = Phaser.Math.Between(this.bounds.y + 60, this.bounds.bottom - 60)
        
        //Randomize safety circle location
        const circleX = Phaser.Math.Between(this.bounds.x + 120, this.bounds.right - 120)
        const circleY = Phaser.Math.Between(this.bounds.y + 120, this.bounds.bottom - 120)

        //Spawn source
        const source = this.scene.physics.add.sprite(spawnX, spawnY, "boss39-source")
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

        //Draw safety circle
        this.telegraph = new DonutTelegraph(
            this.scene,
            circleX,
            circleY,
            this.innerRadius,
            this.innerRadius * 2,
        )

        //Draw stack icon
        const stackIcon = this.scene.add.sprite(circleX, circleY - 25, "stackarrow-icon")
        stackIcon.setOrigin(0.5, 1)
        stackIcon.setScale(1.5)
        stackIcon.setDepth(20)
        
        this.scene.tweens.add({
            targets: stackIcon,
            y: circleY,
            alpha: { from: 1, to: 0.25},
            duration: 300,
            repeat: -1,
            ease: "Sine.easeInOut",
        })

        //Draw donut roomwide telegraph
        this.scene.time.delayedCall(this.config.castTime - 300, () => {
            if (!this.boss || this.boss.health <= 0 || !this.active) return

            this.telegraph?.destroy()
            this.telegraph = new DonutTelegraph(
                this.scene,
                circleX,
                circleY,
                this.innerRadius,
                this.outerRadius,
            )
        })

        this.scene.time.delayedCall(this.config.castTime, () => {
            
            stackIcon.destroy()
            this.telegraph?.destroy()
            this.telegraph = undefined
            
            if (!this.active || !this.boss) {
                source.destroy()
                return
            }

            //Check if player is not in circle
            if (Phaser.Math.Distance.Between(
                this.player.x,
                this.player.y,
                circleX,
                circleY,
            ) >= (this.innerRadius - this.player.hurtboxRadius)) {
                this.player.takeDamage(this.config.damage)
            }

            //Check if looking at source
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

    destroy() {
        this.telegraph?.destroy()
        this.telegraph = undefined
    }

}