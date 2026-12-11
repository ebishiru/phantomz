import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import DirectionIndicator from "../entities/DirectionIndicator";

export default class Boss40MechC extends BossMechanic {

    config = {
        id: "tp-eight-adds-spread-from-boss",
        name: "Corruption",
        castTime: 900,
        castDuration: 900,
        cooldown: 2000,
        showCastBar: true,
        damage: 20,
        range: 0,
        width: 0,
    }

    bounds = this.scene.physics.world.bounds

    indicators: DirectionIndicator[] = []
    germs: Phaser.Physics.Arcade.Sprite[] = []
    germCheck: Phaser.Time.TimerEvent[] = []
    germOverlaps: Phaser.Physics.Arcade.Collider[] = []
    angles = [
        0, Math.PI / 4, Math.PI / 2, Math.PI * 3/4, Math.PI, -Math.PI/4, -Math.PI / 2, -Math.PI * 3/4,
    ]
    spawnAngles: number[] = []
    angleMod = 0

    onCastStart() {
        //Randomize if angles are shifted by 45deg or not
        this.spawnAngles = this.angles
        this.angleMod = Phaser.Math.RND.pick([0, Math.PI/4])
        this.spawnAngles = this.spawnAngles.map(
            angle => angle + this.angleMod
        )

        //Boss jumps to random spot
        const jumpX = Phaser.Math.Between(this.bounds.x + 50, this.bounds.right - 50)
        const jumpY = Phaser.Math.Between(this.bounds.y + 50, this.bounds.bottom - 50)

        this.scene.tweens.add({
            targets: this.boss,
            x: jumpX,
            y: jumpY,
            ease: "Power2",
            duration: 200,
        })

        this.scene.time.delayedCall(200, () => {
            //Spawn indicators
            this.spawnAngles.forEach(angle => {
                const indicator = new DirectionIndicator(
                    this.scene,
                    this.boss,
                    angle,
                    15
                )
                this.indicators.push(indicator)
            })
        })
        
        //Spawn germs after cast time
        this.scene.time.delayedCall(this.config.castTime, () => {

            //Remove indicators
            this.indicators.forEach(i => i.destroy())
            this.indicators = []

            //Spawn germs
            this.spawnAngles.forEach(angle => {
                this.spawnGerm(
                    angle, this.boss.x, this.boss.y
                )
            })
            this.spawnAngles = []
        })
    }

    spawnGerm(direction: number, x: number, y:number) {
        const germ = this.scene.physics.add.sprite(x,y, "boss40-germ")
        germ.setScale(2)
        germ.setOffset(0,0)
        germ.setAlpha(0)
        germ.setCollideWorldBounds(true)

        this.germs.push(germ)

        this.scene.tweens.add({
            targets: germ,
            alpha: { from: 0, to: 1},
            duration: 200,
            ease: "Back.Out",
            onComplete: () => {
                this.handleGerm(this.player, germ, direction)
            }
        })
    }

    handleGerm(player: any, germ: Phaser.Physics.Arcade.Sprite, direction: number) {
        const speed = 200

        //Set velocity based on relative direction
        germ.setVelocity(Math.cos(direction) * speed, Math.sin(direction) * speed)

        //Despawn germ when at edge of screen
        const check = this.scene.time.addEvent({
            delay: 50,
            loop: true,
            callback: () => {
                let reachedEdge = false
                reachedEdge = germ.x >= this.bounds.right - 50 || germ.x <= this.bounds.x + 50 || germ.y >= this.bounds.bottom - 50 || germ.y <= this.bounds.y + 50

                if (reachedEdge) {
                    check.remove()

                    const index = this.germs.indexOf(germ)
                    if (index > -1) {
                        this.germs.splice(index, 1);
                    }
                    germ.destroy()
                }
            }
        })

        this.germCheck.push(check)

        //Collision with player
        const overlap = this.scene.physics.add.overlap(germ, player, () => {
            player.takeDamage(this.config.damage)

            check.remove()
            const overlapIndex = this.germOverlaps.indexOf(overlap)
            if (overlapIndex > -1) {
                this.germOverlaps.splice(overlapIndex, 1)
            }
            overlap.destroy()

            const index = this.germs.indexOf(germ)
            if (index > -1) {
                this.germs.splice(index, 1);
            }
            germ.destroy()
        })

        this.germOverlaps.push(overlap)
    }

    destroy() {
        this.indicators.forEach(i => i.destroy())
        this.germs.forEach(g => g.destroy())
        this.germCheck.forEach(c => c.remove())
        this.germOverlaps.forEach(o => o.destroy())
    }
}