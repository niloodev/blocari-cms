import mongoose, { Schema } from 'mongoose'
import { IPageDocument } from '../pages.types'

export const pagesSchema = new Schema<IPageDocument>(
    {
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: false,
            default: '',
        },
        canonical: {
            type: String,
            required: false,
            default: '',
        },
        opengraphImage: {
            type: String,
            required: false,
            default: '',
        },
        slug: {
            type: String,
            required: true,
            unique: true,
        },
        dynamicAdaptor: {
            type: String,
            index: true,
            required: false,
            default: '',
        },
        content: {
            type: Object,
            required: true,
        },
    },
    { minimize: false, timestamps: true },
)

export const pagesModel =
    mongoose?.models?.Pages || mongoose.model('Pages', pagesSchema)
