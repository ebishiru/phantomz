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
                const t = Phaser.Math.Clamp(
                    ((px - startX) * (endX - startX) + (py - startY) * (endY - startY)) / (lineLen * lineLen),
                    0,
                    1,
                )
                const closestX = startX + t * (endX - startX)
                const closestY = startY + t * (endY - startY)
                const distanceToLine = Phaser.Math.Distance.Between(px, py, closestX, closestY)

                return distanceToLine <= pr + telegraph.width / 2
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