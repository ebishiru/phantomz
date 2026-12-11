import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import LineTelegraph from "../entities/LineTelegraph";
import ConeTelegraph from "../entities/ConeTelegraph";

export default class Boss40MechA extends BossMechanic {

    config = {
        id: "tp-line-rotating-conal",
        name: "Grand Thrust and Twist",
        castTime: 1200,
        castDuration: 1400,
        cooldown: 2000,
        showCastBar: false,
        damage: 20,
        range: 600,
        width: 110,
    }

    coneAngle = Math.PI / 2

    onCastStart() {
        //Randomize clockwise or ccw
        const directions = ["clockwise", "counterclockwise"]
        const direction = Phaser.Utils.Array.GetRandom(directions)

        //Boss jumps to random spot
        const bounds = this.scene.physics.world.bounds

        const jumpX = Phaser.Math.Between(bounds.x + 50, bounds.right - 50)
        const jumpY = Phaser.Math.Between(bounds.y + 50, bounds.bottom - 50)

        this.scene.tweens.add({
            targets: this.boss,
            x: jumpX,
            y: jumpY,
            ease: "Power2",
            duration: 200,
        })

        this.scene.time.delayedCall(200, () => {
            //Show direction logo above boss
            const directionIcon = this.scene.add.sprite(this.boss.x, this.boss.y - 40, `${direction}-icon`)
            directionIcon.setOrigin(0.5, 0.5)
            directionIcon.setScale(1.5)
            directionIcon.setDepth(20)

            //Draw telegraph towards player
            const angle = Phaser.Math.Angle.Between(
                this.boss.x,
                this.boss.y,
                this.player.x,
                this.player.y
            )
    
            const startX = this.boss.x
            const startY = this.boss.y
            const endX = startX + Math.cos(angle) * this.config.range
            const endY = startY + Math.sin(angle) * this.config.range
    
            this.telegraph = new LineTelegraph(
                this.scene,
                this.boss.x,
                this.boss.y,
                angle,
                this.config.range,
                this.config.width
            )

            this.scene.time.delayedCall(this.config.castTime - 200, () => {
                //Remove telegraph and direction icon
                directionIcon.destroy()
                this.telegraph?.destroy()

                //Check line hit
                this.lineHitCheck(startX, startY, endX, endY)

                //Draw conal telegraph after line hit
                this.telegraph = new ConeTelegraph(
                    this.scene,
                    this.boss.x,
                    this.boss.y,
                    angle + (this.coneAngle / 2) * (direction === "clockwise" ? 1 : -1),
                    this.config.range,
                    this.coneAngle
                )

                this.scene.time.delayedCall(this.config.castDuration - this.config.castTime, () => {
                    this.coneHitCheck(this.telegraph)
                    this.telegraph?.destroy()
                })
            })
        })
    }

    lineHitCheck(startX: number, startY: number, endX: number, endY: number) {
        if (!this.active || !this.boss) return
        
        const px = this.player.x
        const py = this.player.y
        const pr = this.player.hurtboxRadius

        const lineLen = Phaser.Math.Distance.Between(startX, startY, endX, endY)
        const directionX = (endX - startX) / lineLen
        const directionY = (endY - startY) / lineLen
        const playerOffsetX = px - startX
        const playerOffsetY = py - startY
        const forwardDistance = playerOffsetX * directionX + playerOffsetY * directionY
        const sideDistance = Math.abs(playerOffsetX * directionY - playerOffsetY * directionX)

        if (forwardDistance >= 0 && forwardDistance <= lineLen + pr && sideDistance <= pr + this.config.width / 2) {
            this.player.takeDamage(this.config.damage);
        }
    }

    coneHitCheck(telegraph: ConeTelegraph) {
        if (!this.active || !this.boss) return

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
            this.player.y,
        )

        if (dist <= this.config.range + this.player.hurtboxRadius) {

            const angleDiff = Phaser.Math.Angle.Wrap(
                angleToPlayer - telegraph.angle
            )

            if (Math.abs(angleDiff) <= this.coneAngle / 2) {
                this.player.takeDamage(this.config.damage)
            }
        }
    }

    destroy() {
        this.telegraph?.destroy()
        this.telegraph = undefined
    }
}