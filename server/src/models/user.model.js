
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true
        },

        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true
        },

        emailVerified: {
            type: Boolean,
            default: false
        },

        emailVerifiedAt: {
            type: Date,
            default: null
        },

        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [8, 'Password must be at least 8 characters long'],
            select: false
        },

        phone: {
            type: String,
            required: [true, 'Phone number is required'],
            unique: true,
            trim: true
        },

        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user'
        },

        isActive: {
            type: Boolean,
            default: true
        },

        refreshTokenHash: {
            type: String,
            select: false
        },

        profileImage: {
            url: {
                type: String,
                default: null
            },
            fileId: {
                type: String,
                default: null
            }
        },
        tokenVersion: {
            type: Number,
            default: 0,
            select: false
        },
    },
    {
        timestamps: true
    }
);

// Hash password only if it is not already hashed
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;

    if (this.$locals.passwordAlreadyHashed) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
