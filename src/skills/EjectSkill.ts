import Phaser from "phaser";
import Skill from "./Skill";

export default class EjectSkill extends Skill {
    player: any

    constructor(scene: Phaser.Scene, player:any) {
        super(scene, player, "eject", "Eject", 28, 5000, 0)
        this.iconKey = "eject-icon"
        this.player = player
    }

    activate() {
        const boss = (this.scene as any).bossManager?.boss
        if (!boss || !boss.active) return

        // cancel any existing knockback/movement tween
        this.scene.tweens.killTweensOf(this.player)
        this.player.body?.setVelocity(0, 0)

        const bossX = boss.x
        const bossY = boss.y
        const dx = this.player.x - boss.x
        const dy = this.player.y - boss.y
        const angle = Math.atan2(dy, dx)
        const currentDistance = Math.sqrt(dx * dx + dy * dy)
        const finalDistance = Phaser.Math.Clamp(
            currentDistance * 2, 150, 350
        )

        this.scene.tweens.add({
            targets: this.player,
            x: bossX,
            y: bossY,
            duration: 200,
            ease: "Sine.easeInOut",
            onComplete: () => {
                //Drop spring VFX
                const ejectVFX = this.scene.add.sprite(boss.x, boss.y, "eject-vfx")
                
                ejectVFX.setOrigin(1, 0.5)
                ejectVFX.setScale(2)
                ejectVFX.setDepth(boss.depth + 1)
                ejectVFX.setRotation(angle + Math.PI)

                const followBoss = () => {
                    if (!boss.active) return
                    ejectVFX.setPosition(boss.x, boss.y)
                    ejectVFX.setDepth(boss.depth + 1)
                }
                this.scene.events.on("update", followBoss)

                this.scene.time.delayedCall(400, () => {
                    this.scene.events.off("update", followBoss)
                    ejectVFX.destroy()
                })

                boss.takeDamage(this.getDamage())

                const bounds = this.scene.physics.world.bounds
                const targetX = Phaser.Math.Clamp(
                    bossX + Math.cos(angle) * finalDistance,
                    bounds.left + this.player.displayWidth / 2,
                    bounds.right - this.player.displayWidth / 2
                )
                const targetY = Phaser.Math.Clamp(
                    bossY + Math.sin(angle) * finalDistance,
                    bounds.top + this.player.displayHeight / 2,
                    bounds.bottom - this.player.displayHeight / 2
                )

                this.scene.tweens.add({
                    targets: this.player,
                    x: targetX,
                    y: targetY,
                    duration: 250,
                    ease: "Sine.easeInOut",
                    onComplete: () => {
                        this.player.body?.setVelocity(0, 0)
                    }
                })
            }
        })
    }
}