import mongoose from "mongoose";
import loadoutLimitsSchema from '../schemasTypes/loadoutLimits.schema.js';
import iconType from "../schemasTypes/typeWithIcon.schema.js";
import colorType from "../schemasTypes/typeWithColor.schema.js"
import nameType from "../schemasTypes/TypeWithName.schema.js"
import customField from "../schemasTypes/customField.schema.js";
import themeSchema from "../schemasTypes/theme.schema.js";
import chapterSchema from "../schemasTypes/chapter.schema.js";

const sessionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Session should have a name'],
        trim: true
    },
    image: {
        type: String,
        trim: true,
        default: null
    },
    lorePdfUrl: {
        type: String,
        trim: true,
        default: null
    },
    loreUpdatedAt: {
        type: Date,
        default: null
    },
    // "Записки" - admin-curated chapters with a picture + description each,
    // array order is display order, enabled gates visibility to players
    // without losing the chapter (admin can re-enable it later).
    chapters: {
        type: [chapterSchema],
        default: []
    },
    password: {
        type: String,
        minLength: 8,
        select: false,
        required: [true, 'Session should have a password']
    },
    adminPassword: {
        type: String,
        minLength: 8,
        select: false,
        required: [true, 'Session should have an admin password']
    },
    customFields: {
        type: [customField],
        default: []
    },
    sharedFields: {
        type: [customField],
        default: []
    },
    notes: {
        type: String,
        default: null
    },
    entityTypes: {
        type: [iconType],
        default: [],
    },
    currencyTypes: {
        type: [iconType],
        default: []
    },
    characteristicsList: {
        type: [nameType],
        default: []
    },
    perkTypes: {
        type: [colorType],
        default: [],
    },
    fightStatuses: {
        type: [iconType],
        default: []
    },
    characters: {
        type: [mongoose.Schema.ObjectId],
        ref: 'Character',
        default: []
    },
    enemies: {
        type: [mongoose.Schema.ObjectId],
        ref: 'Enemy',
        default: []
    },
    entities: {
        type: [mongoose.Schema.ObjectId],
        ref: 'Entity',
        default: []
    },
    perks: {
        type: [mongoose.Schema.ObjectId],
        ref: 'Perk',
        default: []
    },
    effects: {
        type: [mongoose.Schema.ObjectId],
        ref: 'Effect',
        default: []
    },
    loadoutsLimit: {
        type: loadoutLimitsSchema,
        default: () => ({})
    },
    theme: {
        type: themeSchema,
        default: () => ({})
    }
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
})

export default mongoose.model('Session', sessionSchema)