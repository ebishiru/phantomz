import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import LineTelegraph from "../entities/LineTelegraph";
import CircleTelegraph from "../entities/CircleTelegraph";

export default class Boss38MechA extends BossMechanic {

    config = {
        id: "plus-cross-alt-set-location-boss-jump-circle",
        name: "T-rune Damnation",
        castTime: 1100,
        castDuration: 1900,
        cooldown: 2000,
        showCastBar: true,
        damage: 20,
        range: 400,
        width: 120,
    }

    lineTelegraphs: LineTelegraph[] = []
    angleMod: number = 0

    onCastStart() {
        let angleMod = 0;
        //Randomize pattern
        const patterns = ["T", "X"]
        const pattern = Phaser.Utils.Array.GetRandom(patterns)

        if (pattern === "T") {
            this.config.name = "T-rune Damnation"
        } else if (pattern === "X") {
            this.config.name = "X-rune Damnation"
            angleMod = Math.PI / 4
        }

        //Randomize explosion location
        const bounds = this.scene.physics.world.bounds
        const locations = [
            { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 4 },
            { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height * 3/4 },
            { x: bounds.x + bounds.width / 4, y: bounds.y + bounds.height / 2 },
            { x: bounds.x + bounds.width * 3/4, y: bounds.y + bounds.height / 2 }
        ]
        const location = Phaser.Utils.Array.GetRandom(locations)

        //Randomize jump location
        const jumpLocations = [
            { x: bounds.x + bounds.width / 4, y: bounds.y + bounds.height / 4 },
            { x: bounds.x + bounds.width * 3/4, y: bounds.y + bounds.height / 4},
            { x: bounds.x + bounds.width / 4, y: bounds.y + bounds.height * 3/4 },
            { x: bounds.x + bounds.width * 3/4, y: bounds.y + bounds.height * 3/4},
        ]
        const jumpLocation = Phaser.Utils.Array.GetRandom(jumpLocations)

        //Move boss to jumpLocation
        this.scene.tweens.add({
            targets: this.boss,
            x: jumpLocation.x,
            y: jumpLocation.y,
            duration: 200,
            ease: "Power2",
        })

        this.scene.time.delayedCall(200, () => {
            //Draw line telegraphs
            for (let i = 0; i < 4; i++) {
                const angle = i * Math.PI / 2 + angleMod
                const lineTelegraph = new LineTelegraph(
                    this.scene,
                    location.x,
                    location.y,
                    angle,
                    this.config.range,
                    this.config.width
                )
                this.lineTelegraphs.push(lineTelegraph)
            }
        })
        

        this.scene.time.delayedCall(this.config.castTime, () => {
            if (!this.boss || this.boss.health <= 0 || !this.active) return
            
            //Check hit for each line telegraph
            this.lineTelegraphs.forEach(t => {
                const startX = t.x
                const startY = t.y
                const endX = t.x + Math.cos(t.angle) * t.length
                const endY = t.y + Math.sin(t.angle) * t.length

                this.lineHitCheck(startX, startY, endX, endY)
            })

            this.lineTelegraphs.forEach(t => t.destroy())
            this.lineTelegraphs = []

            //Draw rotated lines
            for (let i = 0; i < 4; i++) {
                const angle = i * Math.PI / 2 + angleMod + Math.PI / 4
                const lineTelegraph = new LineTelegraph(
                    this.scene,
                    location.x,
                    location.y,
                    angle,
                    this.config.range,
                    this.config.width
                )
                this.lineTelegraphs.push(lineTelegraph)
            }

            //Draw circle telegraph on boss
            this.telegraph = new CircleTelegraph(
                this.scene,
                this.boss.x,
                this.boss.y,
                this.config.range / 3,
            )

            this.scene.time.delayedCall(this.config.castDuration - this.config.castTime, () => {

                //Check hit for each line telegraph
                this.lineTelegraphs.forEach(t => {
                    const startX = t.x
                    const startY = t.y
                    const endX = t.x + Math.cos(t.angle) * t.length
                    const endY = t.y + Math.sin(t.angle) * t.length

                    this.lineHitCheck(startX, startY, endX, endY)
                })

                this.lineTelegraphs.forEach(t => t.destroy())
                this.lineTelegraphs = []

                //Check hit for circle telegraph
                this.circleHitCheck(this.telegraph.x, this.telegraph.y, this.telegraph.radius)
                this.telegraph.destroy()
                this.telegraph = undefined
            })
        })
    }

    lineHitCheck(startX: number, startY: number, endX: number, endY: number) {
        const px = this.player.x
        const py = this.player.y
        const pr = this.player.hurtboxRadius

        const lineLen = Phaser.Math.Distance.Between(startX, startY, endX, endY);
        const t = Phaser.Math.Clamp(((px - startX) * (endX - startX) + (py - startY) * (endY - startY)) / (lineLen * lineLen), 0, 1);
        const closestX = startX + t * (endX - startX);
        const closestY = startY + t * (endY - startY);

        const distanceToLine = Phaser.Math.Distance.Between(px, py, closestX, closestY);

        if (distanceToLine <= pr + this.config.width / 2) {
            this.player.takeDamage(this.config.damage)
        }
    }

    circleHitCheck(centerX: number, centerY: number, range: number) {
        const hit = Phaser.Math.Distance.Between(
            this.player.x,
            this.player.y,
            centerX,
            centerY,
        ) <= (range + this.player.hurtboxRadius)

        if (hit) {
            this.player.takeDamage(this.config.damage)
        }
    }

    destroy() {
        this.lineTelegraphs.forEach(t => t.destroy())
        this.lineTelegraphs = []
        this.telegraph?.destroy()
        this.telegraph = undefined
    }
}