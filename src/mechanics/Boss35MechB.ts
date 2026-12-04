import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import ConeTelegraph from "../entities/ConeTelegraph";
import WallIndicator from "../entities/WallIndicator";

export default class Boss35MechB extends BossMechanic {

    config = {
        id: "teleport-center-conal-two-sequence",
        name: "Swift Slaughter",
        castTime: 1000,
        castDuration: 1800,
        cooldown: 2000,
        showCastBar: true,
        damage: 20,
        range: 500,
        width: 0,
    }

    coneAngle = Math.PI / 2
    indicators: WallIndicator[] = []
    telegraphAngles: number[] = []
    angles = [
        0, Math.PI / 2, Math.PI, -Math.PI / 2
    ]
    angleMod = 0


    onCastStart() {
        //Pick two angles for two conal telegraphs
        this.telegraphAngles = Phaser.Utils.Array.Shuffle(this.angles).slice(0, 2)

        //Randomize if angles are shifted by 45degrees or not
        this.angleMod = Phaser.Math.RND.pick([0, Math.PI / 4])
        this.telegraphAngles = this.telegraphAngles.map(
            angle => angle + this.angleMod
        )

        //Teleport boss to center of arena
        this.scene.tweens.add({
            targets: this.boss,
            x: this.scene.physics.world.bounds.centerX,
            y: this.scene.physics.world.bounds.centerY,
            duration: 200,
            ease: "Power2",
            onComplete: () => {
                //Draw indicators
                this.indicators = []
                this.telegraphAngles.forEach((angle, index) => {
                    this.scene.time.delayedCall(index * 400, () => {
                        if (!this.boss || this.boss.health <= 0 || !this.active) return

                        const indicator = new WallIndicator(
                            this.scene,
                            Math.cos(angle) * this.config.range / 3 + this.boss.x,
                            Math.sin(angle) * this.config.range / 3 + this.boss.y,
                            Math.PI / 2,
                            15,
                        )
                        this.indicators.push(indicator);
                    })
                })
            }
        })
        
        this.scene.time.delayedCall(this.config.castTime, () => {
            if (!this.boss || this.boss.health <= 0 || !this.active) return
            
            //Draw according telegraph 300ms before hit
            this.telegraphAngles.forEach((angle, index) => {
                this.scene.time.delayedCall(200 + index * 400, () => {
                    if (!this.boss || this.boss.health <= 0 || !this.active) return

                    //Draw telegraph
                    this.telegraph = new ConeTelegraph(
                        this.scene,
                        this.boss.x,
                        this.boss.y,
                        angle,
                        this.config.range,
                        this.coneAngle,
                    )

                    //Check hit and remove telegraph and indicator
                    this.scene.time.delayedCall(200, () => {
                        if (!this.boss || this.boss.health <= 0 || !this.active) return
                        const dist = Phaser.Math.Distance.Between(
                            this.boss.x,
                            this.boss.y,
                            this.player.x,
                            this.player.y,
                        )
                        const angleToPlayer = Phaser.Math.Angle.Between(
                            this.boss.x,
                            this.boss.y,
                            this.player.x,
                            this.player.y
                        )

                        this.checkHit(this.telegraph, dist, angleToPlayer)

                        //Destroy telegraph & indicator after checking hit
                        this.telegraph?.destroy()
                        this.indicators[index]?.destroy()
                    })
                })
            })
        })
    }

    checkHit(telegraph: ConeTelegraph, dist: number, angle: number) {
        if (dist <= telegraph.radius + this.player.hurtboxRadius) {

            const angleDiff = Phaser.Math.Angle.Wrap(angle - telegraph.angle)

            if (Math.abs(angleDiff) <= this.coneAngle / 2) {
                this.player.takeDamage(this.config.damage)
            }
        }
    }

    destroy() {
        this.telegraph?.destroy()
        this.indicators.forEach(indicator => indicator.destroy())
        this.indicators = []
    }
}
