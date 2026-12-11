import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import LineTelegraph from "../entities/LineTelegraph";
import DirectionIndicator from "../entities/DirectionIndicator";

export default class Boss39MechC extends BossMechanic {

    config = {
        id: "two-lines-boss-shift-90-deg",
        name : "Perpendicular Lashes",
        castTime: 1200,
        castDuration: 2000,
        cooldown: 2250,
        showCastBar: false,
        damage: 20,
        range: 700,
        width: 100,
    }

    telegraphAngles: number[] = []
    telegraph2Angles: number[] = []
    indicators: DirectionIndicator[] = []
    lineTelegraphs: LineTelegraph[] = []

    onCastStart() {
        this.telegraphAngles = []
        this.telegraph2Angles = []

        //First telegraph always towards player
        const angle = Phaser.Math.Angle.Between(
            this.boss.x,
            this.boss.y,
            this.player.x,
            this.player.y,
        )
        this.telegraphAngles.push(angle)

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

        //Randomize clockwise or ccw for 2nd set
        const directions = ["clockwise", "counterclockwise"]
        const direction = Phaser.Utils.Array.GetRandom(directions)

        //Show direction logo above boss
        const directionIcon = this.scene.add.sprite(this.boss.x, this.boss.y - 40, `${direction}-icon`)
        directionIcon.setOrigin(0.5, 0.5)
        directionIcon.setScale(1.5)
        directionIcon.setDepth(20)

        //Determine location of 2nd set of line telegraphs
        if (direction === "clockwise") {
            this.telegraphAngles.forEach(angle => {
                this.telegraph2Angles.push(angle + Math.PI/2)
            })
        } else if (direction === "counterclockwise") {
            this.telegraphAngles.forEach(angle => {
                this.telegraph2Angles.push(angle - Math.PI/2)
            })
        }

        //Draw first telegraphs right before hit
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
            //Check hits
            this.lineTelegraphs.forEach((telegraph) => {
                this.lineHitCheck(
                    telegraph.x, 
                    telegraph.y,
                    telegraph.x + Math.cos(telegraph.angle) * telegraph.length,
                    telegraph.y + Math.sin(telegraph.angle) * telegraph.length,
                )
            })

            this.indicators.forEach(i => i.destroy())
            this.indicators = []
            this.lineTelegraphs.forEach(t => t.destroy())
            this.lineTelegraphs = []
        })

        //Draw second set of line telegraphs before hit
        this.scene.time.delayedCall(this.config.castDuration - 500, () => {
            directionIcon.destroy()
            
            if (!this.boss || this.boss.health <= 0 || !this.active) return

            this.telegraph2Angles.forEach((angle) => {
                const lineTelegraph = new LineTelegraph(
                    this.scene,
                    this.boss.x,
                    this.boss.y,
                    angle,
                    this.config.range,
                    this.config.width,
                )
                this.lineTelegraphs.push(lineTelegraph);
            })
        })

        //Check hit for 2nd set of line telegraphs
        this.scene.time.delayedCall(this.config.castDuration, () => {
            //Check hits for 2nd set
            this.lineTelegraphs.forEach((telegraph) => {
                this.lineHitCheck(
                    telegraph.x, 
                    telegraph.y,
                    telegraph.x + Math.cos(telegraph.angle) * telegraph.length,
                    telegraph.y + Math.sin(telegraph.angle) * telegraph.length,
                )
            })
            this.lineTelegraphs.forEach(t => t.destroy())
            this.lineTelegraphs = []
        })

    }

    lineHitCheck(startX: number, startY: number, endX: number, endY: number) {
        if (!this.boss || this.boss.health <= 0 || !this.active) return
        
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
            this.player.takeDamage(this.config.damage)
        }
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
        this.telegraph2Angles = []
    }
}