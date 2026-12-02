import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import LineTelegraph from "../entities/LineTelegraph";
import ConeTelegraph from "../entities/ConeTelegraph";

export default class Boss35MechA extends BossMechanic {

    config = {
        id: "line-rotating-conal",
        name: "Thrust and Twist",
        castTime: 1000,
        castDuration: 1400,
        cooldown: 2000,
        showCastBar: false,
        damage: 20,
        range: 600,
        width: 100,
    }

    coneAngle = Math.PI / 2

    onCastStart() {
        //Randomize clockwise or ccw
        const directions = ["clockwise", "counterclockwise"]
        const direction = Phaser.Utils.Array.GetRandom(directions)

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

        //Check line hit
        this.scene.time.delayedCall(this.config.castTime, () => {
            //Remove telegraph and direction icon
            directionIcon.destroy()
            this.telegraph?.destroy()

            if (!this.active || !this.boss) return

            const px = this.player.x
            const py = this.player.y
            const pr = this.player.hurtboxRadius

            const lineLen = Phaser.Math.Distance.Between(startX, startY, endX, endY);
            const t = Phaser.Math.Clamp(((px - startX) * (endX - startX) + (py - startY) * (endY - startY)) / (lineLen * lineLen), 0, 1);
            const closestX = startX + t * (endX - startX);
            const closestY = startY + t * (endY - startY);

            const distanceToLine = Phaser.Math.Distance.Between(px, py, closestX, closestY);

            if (distanceToLine <= pr + this.config.width / 2) {
                this.player.takeDamage(this.config.damage);
            }

            //Draw conal telegraph after line hit
            this.telegraph = new ConeTelegraph(
                this.scene,
                this.boss.x,
                this.boss.y,
                angle + (this.coneAngle / 2) * (direction === "clockwise" ? 1 : -1),
                this.config.range,
                this.coneAngle
            )

            //Check cone hit
            this.scene.time.delayedCall(this.config.castDuration - this.config.castTime, () => {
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
                        angleToPlayer - this.telegraph.angle
                    )

                    if (Math.abs(angleDiff) <= this.coneAngle / 2) {
                        this.player.takeDamage(this.config.damage)
                    }
                }
                //Cleanup conal telegraph
                this.telegraph?.destroy()
            })
        })
    }

    destroy() {
        this.telegraph?.destroy()
        this.telegraph = undefined
    }
}