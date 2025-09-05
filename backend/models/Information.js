const mongoose = require('mongoose');

const infoSchema = new mongoose.Schema({
    email: String,
    firstname: String,
    lastname: String,
    company: String,
    address: String,
    apartment: String,
    city: String,
    state: String,
    pincode: String,
    phoneNumber: String,
    createdAt: {type: Date, default: Date.now}
});

module.exports = mongoose.model('Info', infoSchema);