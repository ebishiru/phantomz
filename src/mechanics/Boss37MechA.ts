import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import ConeTelegraph from "../entities/ConeTelegraph";

export default class Boss37MechA extends BossMechanic {

    config = {
        id: "pull-cone-alternate-thrice",
        name: "Wrathful Canopy",
        castTime: 1300,
        castDuration: 2900,
        cooldown: 3000,
        showCastBar: false,
        damage: 20,
        range: 400,
        width: 0,
    }

    coneAngle = Math.PI / 3
    coneTelegraphs: ConeTelegraph[] = []
    pendingTimers: Phaser.Time.TimerEvent[] = []
    pullTween?: Phaser.Tweens.Tween

    schedule(delay: number, callback: () => void) {
        const timer = this.scene.time.delayedCall(delay, () => {
            this.pendingTimers = this.pendingTimers.filter(pendingTimer => pendingTimer !== timer)
            if (!this.isActive()) return
            callback()
        })

        this.pendingTimers.push(timer)
    }

    isActive() {
        return this.active && this.boss && this.boss.health > 0
    }

    onCastStart() {
        this.coneTelegraphs.forEach(coneTelegraph => coneTelegraph.destroy())
        this.coneTelegraphs = []

        const angle = Phaser.Math.Angle.Between(
            this.boss.x,
            this.boss.y,
            this.player.x,
            this.player.y
        )

        this.pullTween = this.scene.tweens.add({
            targets: this.player,
            x: this.boss.x,
            y: this.boss.y,
            duration: 200,
            ease: "Sine.easeInOut",
            onComplete: () => {
                if (!this.isActive()) return
                this.schedule(100, () => {
                    for (let i = 0; i < 4; i++) {
                        const coneTelegraph = new ConeTelegraph(
                            this.scene,
                            this.boss.x,
                            this.boss.y,
                            angle + (i * Math.PI / 2),
                            this.config.range,
                            this.coneAngle
                        )
                        this.coneTelegraphs.push(coneTelegraph)
                    }
                })
            }
        })

        this.schedule(this.config.castTime, () => {
        //Check hit for each cone telegraph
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

        this.coneTelegraphs.forEach(coneTelegraph => {
            this.checkHit(coneTelegraph, dist, angleToPlayer)

            //Destroy cone telegraph after checking hit
            coneTelegraph.destroy()
        })

        //Reset cone telegraphs
        this.coneTelegraphs.forEach(coneTelegraph => coneTelegraph.destroy())
        this.coneTelegraphs = []

        //Draw alternate cone telegraphs
        for (let i = 0; i < 4; i++) {
            const coneTelegraph = new ConeTelegraph(
                this.scene,
                this.boss.x,
                this.boss.y,
                angle + (i * Math.PI / 2) + (this.coneAngle),
                this.config.range,
                this.coneAngle
            )
            this.coneTelegraphs.push(coneTelegraph)
        }

        this.schedule(800, () => {
            //Check hit for each cone telegraph
            const dist = Phaser.Math.Distance.Between(
                this.boss.x,
                this.boss.y,
                this.player.x,
                this.player.y
            )
            const angleToPlayer = Phaser.Math.Angle.Between(
                this.boss.x,
                this.boss.y,
                this.player.x,
                this.player.y
            )

            this.coneTelegraphs.forEach(coneTelegraph => {
                this.checkHit(coneTelegraph, dist, angleToPlayer)

                //Destroy cone telegraph after checking hit
                coneTelegraph.destroy()
            })

            //Reset cone telegraphs
            this.coneTelegraphs.forEach(coneTelegraph => coneTelegraph.destroy())
            this.coneTelegraphs = []

            //Draw alternate cone telegraphs again
            for (let i = 0; i < 4; i++) {
                const coneTelegraph = new ConeTelegraph(
                    this.scene,
                    this.boss.x,
                    this.boss.y,
                    angle + (i * Math.PI / 2),
                    this.config.range,
                    this.coneAngle
                )
                this.coneTelegraphs.push(coneTelegraph)
            }

            this.schedule(800, () => {
                //Check hit for each cone telegraph
                const dist = Phaser.Math.Distance.Between(
                    this.boss.x,
                    this.boss.y,
                    this.player.x,
                    this.player.y
                )
                const angleToPlayer = Phaser.Math.Angle.Between(
                    this.boss.x,
                    this.boss.y,
                    this.player.x,
                    this.player.y
                )

                this.coneTelegraphs.forEach(coneTelegraph => {
                    this.checkHit(coneTelegraph, dist, angleToPlayer)

                    //Destroy cone telegraph after checking hit
                    coneTelegraph.destroy()
                })
            })
        })
    })
}

checkHit(telegraph: ConeTelegraph, dist: number, angle: number) {
    if (dist <= telegraph.radius + this.player.hurtboxRadius) {

        const angleDiff = Phaser.Math.Angle.Wrap(angle - telegraph.angle)

        if (Math.abs(angleDiff) <= telegraph.coneAngle / 2) {
            //Player is hit
            this.player.takeDamage(this.config.damage)
        }
    }
}

destroy() {
    this.pendingTimers.forEach(timer => timer.remove(false))
    this.pendingTimers = []
    this.pullTween?.stop()
    this.pullTween = undefined
    this.coneTelegraphs.forEach(coneTelegraph => coneTelegraph.destroy())
    this.coneTelegraphs = []
    super.destroy()
}
}