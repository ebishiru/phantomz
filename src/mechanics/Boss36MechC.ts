import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import LineTelegraph from "../entities/LineTelegraph";
import ConeTelegraph from "../entities/ConeTelegraph";

export default class Boss36MechC extends BossMechanic {

    config = {
        id: "triple-line-teleport-triple-cone-player",
        name: "Raging Thunderclap",
        castTime: 1000,
        castDuration: 2000,
        cooldown: 2500,
        showCastBar: false,
        damage: 20,
        range: 400,
        width: 100,
    }

    coneAngle = Math.PI / 4
    lineOffset = this.config.width * 1.5
    lineTelegraphs: LineTelegraph[] = []
    coneOffset = this.coneAngle * 1.5
    coneTelegraphs: ConeTelegraph[] = []

    onCastStart() {
        this.lineTelegraphs = []
        this.coneTelegraphs = []

        const angle = Phaser.Math.Angle.Between(
            this.boss.x,
            this.boss.y,
            this.player.x,
            this.player.y,
        )

        const dist = Phaser.Math.Distance.Between(
            this.boss.x,
            this.boss.y,
            this.player.x,
            this.player.y,
        )

        //Draw Center Line Telegraph
        const lineTelegraph1 = new LineTelegraph(
            this.scene,
            this.boss.x,
            this.boss.y,
            angle,
            dist + 100,
            this.config.width
        )
        this.lineTelegraphs.push(lineTelegraph1)

        const lineTelegraph1endX = lineTelegraph1.x + Math.cos(angle) * (dist + 100)
        const lineTelegraph1endY = lineTelegraph1.y + Math.sin(angle) * (dist + 100)

        //Draw offset Line Telegraphs
        const perpendicularAngle = angle + Math.PI / 2

        const offsetX = Math.cos(perpendicularAngle) * this.lineOffset
        const offsetY = Math.sin(perpendicularAngle) * this.lineOffset

        const lineTelegraph2 = new LineTelegraph(
            this.scene,
            this.boss.x - offsetX,
            this.boss.y - offsetY,
            angle,
            dist + 100,
            this.config.width
        )
        this.lineTelegraphs.push(lineTelegraph2)

        const lineTelegraph2endX = lineTelegraph2.x + Math.cos(angle) * (dist + 100)
        const lineTelegraph2endY = lineTelegraph2.y + Math.sin(angle) * (dist + 100)

        const lineTelegraph3 = new LineTelegraph(
            this.scene,
            this.boss.x + offsetX,
            this.boss.y + offsetY,
            angle,
            dist + 100,
            this.config.width
        )
        this.lineTelegraphs.push(lineTelegraph3)
        
        const lineTelegraph3endX = lineTelegraph3.x + Math.cos(angle) * (dist + 100)
        const lineTelegraph3endY = lineTelegraph3.y + Math.sin(angle) * (dist + 100)

        //Teleport boss to end of line telegraph
        this.scene.time.delayedCall(this.config.castTime - 300, () => {
            this.scene.tweens.add({
                targets: this.boss,
                x: lineTelegraph1endX,
                y: lineTelegraph1endY,
                duration: 300,
                ease: "Power2",
            })
        })

        this.scene.time.delayedCall(this.config.castTime, () => {
            //Check line hits
            this.lineHitCheck(lineTelegraph1.x, lineTelegraph1.y, lineTelegraph1endX, lineTelegraph1endY)
            this.lineHitCheck(lineTelegraph2.x, lineTelegraph2.y, lineTelegraph2endX, lineTelegraph2endY)
            this.lineHitCheck(lineTelegraph3.x, lineTelegraph3.y, lineTelegraph3endX, lineTelegraph3endY)

            //Remove telegraphs
            this.lineTelegraphs.forEach(t => t.destroy())
            this.lineTelegraphs = []

            //Draw cone telegraph towards player
            const angle = Phaser.Math.Angle.Between(
                this.boss.x,
                this.boss.y,
                this.player.x,
                this.player.y,
            )

            const coneTelegraph1 = new ConeTelegraph(
                this.scene,
                this.boss.x,
                this.boss.y,
                angle,
                this.config.range,
                this.coneAngle,
            )
            this.coneTelegraphs.push(coneTelegraph1)

            //Draw offset cone telegraphs
            const coneTelegraph2 = new ConeTelegraph(
                this.scene,
                this.boss.x,
                this.boss.y,
                angle + this.coneOffset,
                this.config.range,
                this.coneAngle,
            )
            this.coneTelegraphs.push(coneTelegraph2)

            const coneTelegraph3 = new ConeTelegraph(
                this.scene,
                this.boss.x,
                this.boss.y,
                angle - this.coneOffset,
                this.config.range,
                this.coneAngle,
            )
            this.coneTelegraphs.push(coneTelegraph3)

            this.scene.time.delayedCall(1000, () => {
                //Check cone hits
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

                this.coneHitCheck(dist, angleToPlayer, coneTelegraph1.angle)
                this.coneHitCheck(dist, angleToPlayer, coneTelegraph2.angle)
                this.coneHitCheck(dist, angleToPlayer, coneTelegraph3.angle)

                //Cleanup telegraphs
                this.coneTelegraphs.forEach(t => t.destroy())
                this.coneTelegraphs = []
            })

        })
    }

    lineHitCheck(startX: number, startY: number, endX: number, endY: number) {
        if (!this.boss || this.boss.health <= 0 ||!this.active) return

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

    coneHitCheck(dist: number, angleToPlayer: number, telegraphAngle: number) {
        if (!this.boss || this.boss.health <= 0 ||!this.active) return
        
        if (dist <= this.config.range + this.player.hurtboxRadius) {
            const angleDiff = Phaser.Math.Angle.Wrap(
                angleToPlayer - telegraphAngle
            )

            if (Math.abs(angleDiff) <= this.coneAngle / 2) {
                this.player.takeDamage(this.config.damage)
            }
        }
    }

    destroy() {
        this.lineTelegraphs.forEach(t => t.destroy())
        this.lineTelegraphs = []
        this.coneTelegraphs.forEach(t => t.destroy())
        this.coneTelegraphs = []
    }
}