import mongoose, { Schema, Document } from 'mongoose';

export const UserTier = {
    FREE: 'free',
    PRO: 'pro',
    BUSINESS: 'business'
} as const;

export type UserTierType = typeof UserTier[keyof typeof UserTier];

export interface IUser extends Document {
    name: string;
    email: string;
    emailVerified: boolean;
    phoneNumber?: string;
    image?: string;
    role: 'user' | 'admin';
    subscription: {
        tier: UserTierType;
        status: 'active' | 'expired' | 'canceled';
        startDate: Date;
        expiryDate: Date | null;
    };
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    emailVerified: { type: Boolean, default: false },
    phoneNumber: { type: String },
    image: { type: String },

    // Custom Fields
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    subscription: {
        type: Schema.Types.Mixed,
        default: {
            tier: UserTier.FREE,
            status: 'active',
            startDate: new Date(),
            expiryDate: null,
        },
    },
}, { timestamps: true });

export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
