import mongoose from 'mongoose';

export const ISSUE_CATEGORIES = [
    'Booking Issue',
    'Vehicle Issue',
    'Chauffeur Issue',
    'Payment or Pricing Query',
    'Website or Technical Issue',
    'Other',
];

export const ISSUE_STATUSES = [
    'Open',
    'In Progress',
    'Resolved',
    'Closed',
];

const customerUpdateSchema = new mongoose.Schema(
    {
        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1500,
        },
        status: {
            type: String,
            enum: ISSUE_STATUSES,
            required: true,
        },
        createdAt: {
            type: Date,
            default: Date.now,
        },
    },
    { _id: true }
);

const issueSchema = new mongoose.Schema(
    {
        issueRef: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        customerName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 80,
        },
        customerEmail: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },
        customerPhone: {
            type: String,
            trim: true,
            default: '',
        },
        category: {
            type: String,
            enum: ISSUE_CATEGORIES,
            required: true,
        },
        subject: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150,
        },
        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 3000,
        },
        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Booking',
            default: null,
        },
        attachment: {
            url: { type: String, default: null },
            fileId: { type: String, default: null },
        },
        status: {
            type: String,
            enum: ISSUE_STATUSES,
            default: 'Open',
        },
        adminNotes: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: '',
            select: false,
        },
        customerUpdates: {
            type: [customerUpdateSchema],
            default: [],
        },
        statusUpdatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        statusUpdatedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

issueSchema.index({ customer: 1, createdAt: -1 });
issueSchema.index({ status: 1, category: 1, createdAt: -1 });

const Issue = mongoose.model('Issue', issueSchema);

export default Issue;
