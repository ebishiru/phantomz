import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import LineTelegraph from "../entities/LineTelegraph";

export default class Boss1MechC extends BossMechanic {

    config = {
        id: "line-boss-player",
        name: "Minor Venom Spit",
        castTime: 1000,
        castDuration: 1000,
        cooldown: 2000,
        showCastBar: false,
        damage: 15,
        range: 700,
        width: 80,
    }

    onCastStart() {
        const angle = Phaser.Math.Angle.Between(
            this.boss.x,
            this.boss.y,
            this.player.x,
            this.player.y
        )

        //Draw Telegraph
        this.telegraph = new LineTelegraph(
            this.scene,
            this.boss.x,
            this.boss.y,
            angle,
            this.config.range,
            this.config.width,
        )
    }

    execute() {
        const angle = this.telegraph.angle
        const startX = this.boss.x
        const startY = this.boss.y
        const endX = startX + Math.cos(angle) * this.config.range
        const endY = startY + Math.sin(angle) * this.config.range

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

        this.telegraph?.destroy()
        this.telegraph = undefined
    }
}