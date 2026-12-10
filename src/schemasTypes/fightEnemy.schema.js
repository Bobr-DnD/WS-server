import mongoose from "mongoose"
import healthSchema from "./health.schema.js"
import characteristics from "./characteristics.schema.js"
import fightPositionSchema from "./fightPosition.schema.js"

const fightEnemySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Enemy should have a name'],
            trim: true
        },
        image: {
            type: String,
            default: null
        },
        notes: {
            type: String,
            default: null
        },
        characteristics: {
            type: [characteristics],
            default: null
        },
        health: {
            type: [healthSchema],
            default: []
        },
        healthVisible: {
            type: Boolean,
            default: true
        },
        effects: {
            type: [mongoose.Schema.ObjectId],
            ref: 'Effect',
            default: []
        },
        perks: {
            type: [mongoose.Schema.ObjectId],
            ref: 'Perk',
            default: []
        },
        entities: {
            type: [mongoose.Schema.ObjectId],
            ref: 'Entity',
            default: []
        },
        position: {
            type: fightPositionSchema,
            default: () => ({})
        },
        statuses: {
            type: [String],
            default: []
        }
    },
    {
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
)

fightEnemySchema.virtual('id').get(function () {
    return this._id.toString()
})

export default fightEnemySchema
