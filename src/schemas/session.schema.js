import mongoose from "mongoose";
import loadoutLimitsSchema from '../schemasTypes/loadoutLimits.schema.js';
import iconType from "../schemasTypes/typeWithIcon.schema.js";
import colorType from "../schemasTypes/typeWithColor.schema.js"
import nameType from "../schemasTypes/TypeWithName.schema.js"
import customField from "../schemasTypes/customField.schema.js";
import themeSchema from "../schemasTypes/theme.schema.js";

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
    // Same shape as customFields, but shown/editable by every player on
    // their own character page, not scoped to one character.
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
    // Catalog of selectable fight-status labels (e.g. "Отруєний", "Оглушений")
    // - a character/enemy's current one (per fight) lives on the fight's own
    // participant/enemy entry, referencing one of these by name.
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