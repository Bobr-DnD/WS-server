import mongoose from "mongoose"
import healthSchema from "./health.schema.js"
import characteristics from "./characteristics.schema.js"
import fightPositionSchema from "./fightPosition.schema.js"

// A fight stores a FULL, independent copy of an enemy, not a reference to
// the shared Enemy catalog - editing one here only ever affects this one
// fight, and the same catalog enemy can be added more than once as
// separate, independently-tracked copies (own position, own health,
// own everything). The catalog (schemas/enemy.schema.js) is just where a
// copy's starting data comes from.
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
        // Names of entries in Session.fightStatuses - stackable (the same
        // name can repeat, e.g. 2x "Отруєний").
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
