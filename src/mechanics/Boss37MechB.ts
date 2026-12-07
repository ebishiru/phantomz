import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import DonutTelegraph from "../entities/DonutTelegraph";
import CircleTelegraph from "../entities/CircleTelegraph";

export default class Boss37MechB extends BossMechanic {

    config = {
        id: "knockback-circle-donut-alternative",
        name: "Crushing Roots",
        castTime: 1300,
        castDuration:  2900,
        cooldown: 3000,
        showCastBar: true,
        damage: 20,
        range: 100,
        width: 100,
    }

    knockbackDistance = 300
    donutTelegraphs: DonutTelegraph[] = []
    
    onCastStart() {
        const centerX = this.boss.x
        const centerY = this.boss.y
        const randomizeSize = Math.random()*60

        //Perform knockback
        this.performKnockback()

        this.scene.time.delayedCall(300, () => {
            //Draw circle telegraph
            this.telegraph = new CircleTelegraph(
                this.scene,
                centerX,
                centerY,
                this.config.range + randomizeSize
            )

            //Draw middle donut telegraph
            const midDonut = new DonutTelegraph(
                this.scene,
                centerX,
                centerY,
                this.config.range + randomizeSize + this.config.width,
                this.config.range + randomizeSize + this.config.width * 2
            )
            this.donutTelegraphs.push(midDonut)
        })

        this.scene.time.delayedCall(this.config.castTime, () => {
            if (!this.boss || this.boss.health <= 0 ||!this.active) return

            let hit = false
            
            const dist = Phaser.Math.Distance.Between(
                centerX,
                centerY,
                this.player.x,
                this.player.y,
            )

            //Check hit for circle and mid donut
            if (this.circleHitCheck(dist, this.telegraph.radius)) {
                hit = true
            }
            else if (this.donutTelegraphs.some(t => this.donutHitCheck(dist, t.innerRadius, t.outerRadius))) {
                hit = true
            }

            if (hit) {
                this.player.takeDamage(this.config.damage)
            }

            this.telegraph?.destroy()
            this.telegraph = undefined
            this.donutTelegraphs.forEach(t => t.destroy())
            this.donutTelegraphs = []

            //Draw inner and outer donut telegraphs
            const innerDonut = new DonutTelegraph(
                this.scene,
                centerX,
                centerY,
                this.config.range + randomizeSize,
                this.config.range + randomizeSize + this.config.width
            )
            this.donutTelegraphs.push(innerDonut)

            const outerDonut = new DonutTelegraph(
                this.scene,
                centerX,
                centerY,
                this.config.range + randomizeSize + this.config.width * 2,
                this.config.range + randomizeSize + this.config.width * 3
            )
            this.donutTelegraphs.push(outerDonut)

            this.scene.time.delayedCall(800, () => {
                if (!this.boss || this.boss.health <= 0 ||!this.active) return

                let hit = false

                const dist = Phaser.Math.Distance.Between(
                    centerX,
                    centerY,
                    this.player.x,
                    this.player.y,
                )

                //Check hit for donut telegraphs
                if (this.donutTelegraphs.some(t => this.donutHitCheck(dist, t.innerRadius, t.outerRadius))) {
                    hit = true
                }

                if (hit) {
                    this.player.takeDamage(this.config.damage)
                }

                this.telegraph?.destroy()
                this.telegraph = undefined
                this.donutTelegraphs.forEach(t => t.destroy())
                this.donutTelegraphs = []

                //Draw circle and midDonut telegraphs again
                this.telegraph = new CircleTelegraph(
                    this.scene,
                    centerX,
                    centerY,
                    this.config.range + randomizeSize,
                )

                const midDonut = new DonutTelegraph(
                    this.scene,
                    centerX,
                    centerY,
                    this.config.range + randomizeSize + this.config.width,
                    this.config.range + randomizeSize + this.config.width * 2
                )
                this.donutTelegraphs.push(midDonut)

                this.scene.time.delayedCall(800, () => {
                    if (!this.boss || this.boss.health <= 0 ||!this.active) return

                    let hit = false
                    
                    const dist = Phaser.Math.Distance.Between(
                        centerX,
                        centerY,
                        this.player.x,
                        this.player.y,
                    )

                    //Check hit for circle and mid donut
                    if (this.circleHitCheck(dist, this.telegraph.radius)) {
                        hit = true
                    }
                    else if (this.donutTelegraphs.some(t => this.donutHitCheck(dist, t.innerRadius, t.outerRadius))) {
                        hit = true
                    }

                    if (hit) {
                        this.player.takeDamage(this.config.damage)
                    }

                    this.telegraph?.destroy()
                    this.telegraph = undefined
                    this.donutTelegraphs.forEach(t => t.destroy())
                    this.donutTelegraphs = []
                })
            })
        })
    }

    performKnockback() {
        if (!this.boss || this.boss.health <= 0 ||!this.active) return

        //Push player back
        const angleFromBoss = Phaser.Math.Angle.Between(
            this.boss.x,
            this.boss.y,
            this.player.x,
            this.player.y
        )
        
        const endX = this.player.x + Math.cos(angleFromBoss) * this.knockbackDistance
        const endY = this.player.y + Math.sin(angleFromBoss) * this.knockbackDistance

        this.scene.tweens.add({
            targets: this.player,
            x: endX,
            y: endY,
            duration: 300,
            ease: "Cubic.easeOut",
        })
    }

    circleHitCheck(dist: number, radius: number) {
        return (dist <= (radius + this.player.hurtboxRadius))
    }

    donutHitCheck(dist: number, innerRadius: number, outerRadius: number) {
        return (dist >= innerRadius - this.player.hurtboxRadius &&
            dist <= outerRadius + this.player.hurtboxRadius
        )
    }

    destroy() {
        this.telegraph?.destroy()
        this.telegraph = undefined
        this.donutTelegraphs.forEach(t => t.destroy())
        this.donutTelegraphs = []
    }
}