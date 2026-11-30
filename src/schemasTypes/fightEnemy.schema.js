import mongoose from "mongoose"
import fightPositionSchema from "./fightPosition.schema.js"

// Enemies are now their own top-level, session-scoped documents (like
// Character) - a fight just references one plus where it stands on the
// board, exactly mirroring fightParticipant.schema.js's character wrapper.
const fightEnemySchema = new mongoose.Schema(
    {
        enemy: {
            type: mongoose.Schema.ObjectId,
            ref: 'Enemy',
            required: [true, 'Fight enemy entry should reference an enemy']
        },
        position: {
            type: fightPositionSchema,
            default: () => ({})
        },
        // Names of entries in Session.fightStatuses - stackable (the same
        // name can repeat, e.g. 2x "Отруєний"), per-fight like position, not
        // something that persists on the Enemy itself.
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
