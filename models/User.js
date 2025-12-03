const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    google: { type: Boolean, default: false },
    orders: [
        {
            products: [
                {
                    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
                    quantity: { type: Number, required: true, min: 1 }
                }
            ],
            totalAmount: { type: Number, required: true, min: 0 },
            status: { type: String, enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
            createdAt: { type: Date, default: Date.now }
        }
    ]
});

const User = mongoose.model('User', userSchema);
module.exports = User;


