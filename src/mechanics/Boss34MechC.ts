import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import LineTelegraph from "../entities/LineTelegraph";
import DirectionIndicator from "../entities/DirectionIndicator";

export default class Boss34MechC extends BossMechanic {

    config = {
        id: "two-lines-boss-one-player",
        name: "Tentacle Lashes",
        castTime: 1200,
        castDuration: 1200,
        cooldown: 2000,
        showCastBar: false,
        damage: 20,
        range: 700,
        width: 100,
    }
    
    telegraphAngles: number[] = []
    indicators: DirectionIndicator[] = []
    lineTelegraphs: LineTelegraph[] = []

    onCastStart() {
        this.telegraphAngles = [];

        //First telegraph always towards player
        const angle = Phaser.Math.Angle.Between(
            this.boss.x,
            this.boss.y,
            this.player.x,
            this.player.y
        )
        this.telegraphAngles.push(angle);

        //Second telegraph random angle away from first telegraph
        const randomAngle = Phaser.Math.Between(Math.PI/2, Math.PI);
        const randomDirection = Phaser.Math.RND.pick([-1, 1]);
        const secondAngle = Phaser.Math.Angle.Wrap(angle + randomAngle * randomDirection);
        this.telegraphAngles.push(secondAngle);

        //Draw indicators
        this.telegraphAngles.forEach((angle) => {
            const indicator = new DirectionIndicator(
                this.scene,
                this.boss,
                angle,
            )
            this.indicators.push(indicator);
        })

        //Draw telegraphs right before hit
        this.scene.time.delayedCall((this.config.castTime - 500), () => {
            if (!this.boss || this.boss.health <= 0 || !this.active) return

            this.telegraphAngles.forEach((angle) => {
                const lineTelegraph = new LineTelegraph(
                    this.scene,
                    this.boss.x,
                    this.boss.y,
                    angle,
                    this.config.range,
                    this.config.width,
                )
                this.lineTelegraphs.push(lineTelegraph);
            });
        });

        this.scene.time.delayedCall(this.config.castTime, () => {
            if (!this.boss || this.boss.health <= 0 || !this.active) return

            const playerHit = this.lineTelegraphs.some((telegraph) => {
                const startX = telegraph.x
                const startY = telegraph.y
                const endX = startX + Math.cos(telegraph.angle) * telegraph.length
                const endY = startY + Math.sin(telegraph.angle) * telegraph.length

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

                return forwardDistance >= 0 && forwardDistance <= lineLen + pr && sideDistance <= pr + telegraph.width / 2
            })

            if (playerHit) {
                this.player.takeDamage(this.config.damage);
            }

            //Remove indicators after cast time
            this.indicators.forEach((indicator) => {
                indicator.destroy();
            })
            this.indicators = [];

            //Remove telegraphs after cast time
            this.lineTelegraphs.forEach((lineTelegraph) => {
                lineTelegraph.destroy();
            })
            this.lineTelegraphs = [];
            this.telegraphAngles = [];
        })
    }

    destroy() {
        this.indicators.forEach((indicator) => {
            indicator.destroy();
        })
        this.lineTelegraphs.forEach((lineTelegraph) => {
            lineTelegraph.destroy();
        })
        this.indicators = [];
        this.lineTelegraphs = [];
        this.telegraphAngles = [];
    }
}