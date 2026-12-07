import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import CircleTelegraph from "../entities/CircleTelegraph";
import DonutTelegraph from "../entities/DonutTelegraph";

export default class Boss36MechA extends BossMechanic {

    config = {
        id: "donut-expand-player-and-boss",
        name: "Echoing Cry",
        castTime: 800,
        castDuration: 800,
        cooldown: 2000,
        showCastBar: false,
        damage: 20,
        range: 80,
        width: 120,
    }

    circleTelegraphs: CircleTelegraph[] = []
    donutTelegraphs: DonutTelegraph[] = []

    onCastStart() {
        this.circleTelegraphs = []
        this.donutTelegraphs = []
        
        //Draw circle telegraphs on player and boss
        const centerPlayerX = this.player.x
        const centerPlayerY = this.player.y
        const centerBossX = this.boss.x
        const centerBossY = this.boss.y

        const playerTelegraph = new CircleTelegraph(
            this.scene,
            centerPlayerX,
            centerPlayerY,
            this.config.range,
        )

        this.circleTelegraphs.push(playerTelegraph)

        const bossTelegraph = new CircleTelegraph(
            this.scene,
            centerBossX,
            centerBossY,
            this.config.range,
        )

        this.circleTelegraphs.push(bossTelegraph)

        this.scene.time.delayedCall(this.config.castTime, () => {
            //Check circle hits
            this.circleHitCheck(centerPlayerX, centerPlayerY, this.player.x, this.player.y)
            this.circleHitCheck(centerBossX, centerBossY, this.player.x, this.player.y)

            this.circleTelegraphs.forEach(t => t.destroy())
            this.circleTelegraphs = []

            //Draw first donut telegraphs
            const playerDonut1 = new DonutTelegraph(
                this.scene,
                centerPlayerX,
                centerPlayerY,
                this.config.range,
                this.config.range + this.config.width,
            )
            this.donutTelegraphs.push(playerDonut1)

            const bossDonut1 = new DonutTelegraph(
                this.scene,
                centerBossX,
                centerBossY,
                this.config.range,
                this.config.range + this.config.width,
            )
            this.donutTelegraphs.push(bossDonut1)

            this.scene.time.delayedCall(800, () => {
                //Check first donuts hits
                this.donutHitCheck(centerPlayerX, centerPlayerY, this.player.x, this.player.y, playerDonut1.innerRadius, playerDonut1.outerRadius)
                this.donutHitCheck(centerBossX, centerBossY, this.player.x, this.player.y, bossDonut1.innerRadius, bossDonut1.outerRadius)
            
                //Remove donut telegraphs
                this.donutTelegraphs.forEach(t => t.destroy())
                this.donutTelegraphs = []

                //Spawn second set of donut telegraphs
                const playerDonut2 = new DonutTelegraph(
                    this.scene,
                    centerPlayerX,
                    centerPlayerY,
                    this.config.range + this.config.width,
                    this.config.range + this.config.width * 2,
                )
                this.donutTelegraphs.push(playerDonut2)

                const bossDonut2 = new DonutTelegraph(
                    this.scene,
                    centerBossX,
                    centerBossY,
                    this.config.range + this.config.width,
                    this.config.range + this.config.width * 2,
                )
                this.donutTelegraphs.push(bossDonut2)

                this.scene.time.delayedCall(800, () => {
                    //Check second donuts hits
                    this.donutHitCheck(centerPlayerX, centerPlayerY, this.player.x, this.player.y, playerDonut2.innerRadius, playerDonut2.outerRadius)
                    this.donutHitCheck(centerBossX, centerBossY, this.player.x, this.player.y, bossDonut2.innerRadius, bossDonut2.outerRadius)

                    //Remove telegraphs
                    this.donutTelegraphs.forEach(t => t.destroy())
                    this.donutTelegraphs = []
                })
            })
        })
    }

    circleHitCheck(centerX: number, centerY: number, playerX: number, playerY: number) {
        if (!this.boss || this.boss.health <= 0 ||!this.active) return

        const hit = Phaser.Math.Distance.Between(
            playerX,
            playerY,
            centerX,
            centerY,
        ) <= (this.config.range + this.player.hurtboxRadius)

        if (hit) {
            this.player.takeDamage(this.config.damage)
        }
    }

    donutHitCheck(centerX: number, centerY: number, playerX: number, playerY: number, innerRadius: number, outerRadius: number) {
        if (!this.boss || this.boss.health <= 0 ||!this.active) return

        const dist = Phaser.Math.Distance.Between(
            playerX,
            playerY,
            centerX,
            centerY,
        )

        if (dist >= innerRadius - this.player.hurtboxRadius && dist <= (outerRadius + this.player.hurtboxRadius)) {
            this.player.takeDamage(this.config.damage)
        }
    }

    destroy() {
        this.circleTelegraphs.forEach(t => t.destroy())
        this.circleTelegraphs = []
        this.donutTelegraphs.forEach(t => t.destroy())
        this.donutTelegraphs = []
    }
}