import Phaser from "phaser";
import BossMechanic from "./BossMechanic";
import RectangleTelegraph from "../entities/RectangleTelegraph";

export default class Boss33MechB extends BossMechanic {

    config = {
        id: "two-pickup-roomwide",
        name: "Sacred Wards",
        castTime: 2700,
        castDuration: 2700,
        cooldown: 3000,
        showCastBar: true,
        damage: 20,
        range: 0,
        width: 0,
    }

    pickups: Phaser.Physics.Arcade.Sprite[] = []

    onCastStart() {
        //Randomize spawn locations
        const bounds = this.scene.physics.world.bounds
        const locations = [
            { x: bounds.x + bounds.width / 4, y: bounds.y + bounds.height / 4 },
            { x: bounds.x + bounds.width * 3/4, y: bounds.y + bounds.height / 4 },
            { x: bounds.x + bounds.width / 4, y: bounds.y + bounds.height * 3/4 },
            { x: bounds.x + bounds.width * 3/4, y: bounds.y + bounds.height * 3/4 }
        ]
        const shuffledLocations = Phaser.Utils.Array.Shuffle(locations)
        const spawnLocations = shuffledLocations.slice(0, 2)

        //Spawn pickups
        spawnLocations.forEach((location) => {
            const pickup = this.scene.physics.add.sprite(location.x, location.y, "boss33-pickup");
            pickup.setScale(2);
            pickup.setOffset(0, 0);
            pickup.setCollideWorldBounds(true);
            this.pickups.push(pickup);
        });

        //Draw roomwide telegraph
        const telegraph = new RectangleTelegraph(
            this.scene,
            bounds.x,
            bounds.y,
            bounds.width,
            bounds.height,
        )

        //Remove pickup if player collides with it
        this.pickups.forEach((pickup) => {
            this.scene.physics.add.overlap(this.player, pickup, () => {
                pickup.destroy()
                this.pickups = this.pickups.filter(p => p !== pickup)

                //if all pickups are collected, destroy telegraph
                if (this.pickups.length === 0) {
                    telegraph.destroy()
                }
            })
        })

        this.scene.time.delayedCall(this.config.castTime, () => {
            if (!this.boss || this.boss.health <= 0 || !this.active) return
            if (this.pickups.length === 0) return

            //Deal damage to player if there are pickups remaining
            this.player.takeDamage(this.config.damage)

            //Destroy pickups
            this.pickups.forEach((pickup) => {
                pickup.destroy()
            })

            //Destroy telegraph
            telegraph.destroy()
        })
    }

    destroy() {
        this.telegraph?.destroy()
        this.telegraph = undefined
        this.pickups.forEach((pickup) => {
            pickup.destroy()
        })
    }
}