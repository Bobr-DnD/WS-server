import mongoose from "mongoose";

const chapterSchema = new mongoose.Schema(
    {
        image: {
            type: String,
            trim: true,
            default: null
        },
        description: {
            type: String,
            trim: true,
            default: ''
        },
        enabled: {
            type: Boolean,
            default: true
        }
    },
    {
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
)

chapterSchema.virtual('id').get(function () {
    return this._id.toString()
})

export default chapterSchema
