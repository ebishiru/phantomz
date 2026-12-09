import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import WallIndicator from "../entities/WallIndicator";

export default class Boss38MechC extends BossMechanic {

    config = {
        id: "two-wave-minion-four-directions",
        name: "Demonlite Thievery",
        castTime: 1600,
        castDuration: 2000,
        cooldown: 3000,
        showCastBar: false,
        damage: 20,
        range: 0,
        width: 0,
    }

    bounds = this.scene.physics.world.bounds

    indicators: WallIndicator[] = []
    indicators2: WallIndicator[] = []
    minions: Phaser.Physics.Arcade.Sprite[] = []
    minionChecks: Phaser.Time.TimerEvent[] = []
    minionOverlaps: Phaser.Physics.Arcade.Collider[] = []

    spawnpoints: {
        direction: "north" | "south" | "east" | "west",
        x: number,
        y: number,
    }[] = []
    spawnpoints2: {
        direction: "north" | "south" | "east" | "west",
        x: number,
        y: number,
    }[] = []

    onCastStart() {
        //Randomize spawnpoints

        this.spawnpoints = [
            {
                direction: "north",
                x: Phaser.Math.Between(this.bounds.x + 90, this.bounds.right - 90),
                y: this.bounds.y + 50,
            },
            {
                direction: "south",
                x: Phaser.Math.Between(this.bounds.x + 90, this.bounds.right - 90),
                y: this.bounds.bottom - 50,
            },
            {
                direction: "west",
                x: this.bounds.x + 50,
                y: Phaser.Math.Between(this.bounds.y + 90, this.bounds.bottom - 90),
            },
            {
                direction: "east",
                x: this.bounds.right - 50,
                y: Phaser.Math.Between(this.bounds.y + 90, this.bounds.bottom - 90),
            },
        ]

        //Spawn indicators
        this.spawnpoints.forEach(spawnpoint => {

            let indicatorX = spawnpoint.x
            let indicatorY = spawnpoint.y
            let indicatorAngle = 0

            if (spawnpoint.direction === "north") {
                indicatorY = this.bounds.y + 10
                indicatorAngle = Math.PI / 2
            }

            if (spawnpoint.direction === "south") {
                indicatorY = this.bounds.bottom - 10
                indicatorAngle = -Math.PI / 2
            }

            if (spawnpoint.direction === "west") {
                indicatorX = this.bounds.x + 10
                indicatorAngle = 0
            }

            if (spawnpoint.direction === "east") {
                indicatorX = this.bounds.right - 10
                indicatorAngle = Math.PI
            }

            this.indicator = new WallIndicator(
                this.scene,
                indicatorX,
                indicatorY,
                indicatorAngle,
                10,
            )
            this.indicators.push(this.indicator)
        })

        //Spawn minions after cast time
        this.scene.time.delayedCall(this.config.castTime / 2, () => {

            //Remove indicators
            this.indicators.forEach(i => i.destroy())
            this.indicators = []

            //Spawn minions
            this.spawnpoints.forEach(spawnpoint => {
                this.spawnMinion(
                    spawnpoint.direction,
                    spawnpoint.x,
                    spawnpoint.y,
                )
            })

            this.spawnpoints = []
        })

        //Randomize spawnpoints2 for second wave of minions
        this.spawnpoints2 = [
            {
                direction: "north",
                x: Phaser.Math.Between(this.bounds.x + 90, this.bounds.right - 90),
                y: this.bounds.y + 50,
            },
            {
                direction: "south",
                x: Phaser.Math.Between(this.bounds.x + 90, this.bounds.right - 90),
                y: this.bounds.bottom - 50,
            },
            {
                direction: "west",
                x: this.bounds.x + 50,
                y: Phaser.Math.Between(this.bounds.y + 90, this.bounds.bottom - 90),
            },
            {
                direction: "east",
                x: this.bounds.right - 50,
                y: Phaser.Math.Between(this.bounds.y + 90, this.bounds.bottom - 90),
            },
        ]
        
        this.scene.time.delayedCall(this.config.castTime / 2, () => {
            //Spawn 2nd set of indicators
            this.spawnpoints2.forEach(spawnpoint => {

                let indicatorX = spawnpoint.x
                let indicatorY = spawnpoint.y
                let indicatorAngle = 0

                if (spawnpoint.direction === "north") {
                    indicatorY = this.bounds.y + 10
                    indicatorAngle = Math.PI / 2
                }

                if (spawnpoint.direction === "south") {
                    indicatorY = this.bounds.bottom - 10
                    indicatorAngle = -Math.PI / 2
                }

                if (spawnpoint.direction === "west") {
                    indicatorX = this.bounds.x + 10
                    indicatorAngle = 0
                }

                if (spawnpoint.direction === "east") {
                    indicatorX = this.bounds.right - 10
                    indicatorAngle = Math.PI
                }

                this.indicator = new WallIndicator(
                    this.scene,
                    indicatorX,
                    indicatorY,
                    indicatorAngle,
                    10,
                )
                this.indicators2.push(this.indicator)
            })
        })

        //Spawn 2nd set of minions after castduration
        this.scene.time.delayedCall(this.config.castTime, () => {

            //Remove 2nd set of indicators
            this.indicators2.forEach(i => i.destroy())
            this.indicators2 = []

            //Spawn 2nd set of minions
            this.spawnpoints2.forEach(spawnpoint => {
                this.spawnMinion(
                    spawnpoint.direction,
                    spawnpoint.x,
                    spawnpoint.y,
                )
            })

            this.spawnpoints2 = []
        }) 

    }

    spawnMinion(direction: "north" | "south" | "east" | "west", x: number, y: number) {
        const minion = this.scene.physics.add.sprite(x, y, "boss38-minion")
        minion.setScale(3)
        minion.setOffset(0, 0)
        minion.setAlpha(0)
        minion.setCollideWorldBounds(true)

        //Orientate minion based on direction
        if (direction === "north") {
            minion.setAngle(90)
        }
        if (direction === "west") {
            minion.setAngle(0)
        }
        if (direction === "east") {
            minion.setAngle(180)
        }
        if (direction === "south") {
            minion.setAngle(-90)
        }

        this.minions.push(minion)

        this.scene.tweens.add({
            targets: minion,
            alpha: { from: 0, to: 1},
            duration: 200,
            ease: "Back.Out",
            onComplete: () => {
                this.handleMinion(this.player, minion, direction)
            }
        })
    }

    handleMinion(player: any, minion: Phaser.Physics.Arcade.Sprite, direction: "north" | "south" | "east" | "west") {
        const speed = 200

        //Determine velocity based on direction
        if (direction === "north") {
            minion.setVelocity(0, speed)
        }
        if (direction === "south") {
            minion.setVelocity(0, -speed)
        }
        if (direction === "west") {
            minion.setVelocity(speed, 0)
        }
        if (direction === "east") {
            minion.setVelocity(-speed, 0)
        }

        //Despawn minions at edge of screen
        const check = this.scene.time.addEvent({
            delay: 50,
            loop: true,
            callback: () => {
                let reachedOtherSide = false

                if (direction === "north") {
                    reachedOtherSide = minion.y >= this.bounds.bottom - 50
                }

                if (direction === "south") {
                    reachedOtherSide = minion.y <= this.bounds.y + 50
                }

                if (direction === "west") {
                    reachedOtherSide = minion.x >= this.bounds.right - 50
                }

                if (direction === "east") {
                    reachedOtherSide = minion.x <= this.bounds.x + 50
                }

                if (reachedOtherSide) {
                    check.remove()

                    const index = this.minions.indexOf(minion)
                    if (index > -1) {
                        this.minions.splice(index, 1);
                    }
                    minion.destroy()
                }
            }
        })

        this.minionChecks.push(check)

        //Collision with player
        const overlap = this.scene.physics.add.overlap(minion, player, () => {
            player.takeDamage(this.config.damage)

            check.remove()
            const overlapIndex = this.minionOverlaps.indexOf(overlap)
            if (overlapIndex > -1) {
                this.minionOverlaps.splice(overlapIndex, 1)
            }
            overlap.destroy()

            const index = this.minions.indexOf(minion)
            if (index > -1) {
                this.minions.splice(index, 1);
            }
            minion.destroy()
        })

        this.minionOverlaps.push(overlap)
    }
}