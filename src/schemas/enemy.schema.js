import mongoose from 'mongoose'
import healthSchema from '../schemasTypes/health.schema.js';
import characteristics from '../schemasTypes/characteristics.schema.js';

const enemySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Enemy should have a name'],
        trim: true
    },
    session: {
        type: mongoose.Schema.ObjectId,
        ref: 'Session',
        require: [true, 'Enemy should have a session']
    },
    image: {
        type: String,
        trim: true,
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
        default: [],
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
    }
},
    {
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    });

enemySchema.virtual('id').get(function () {
    return this._id.toString()
})

export default mongoose.model('Enemy', enemySchema)
