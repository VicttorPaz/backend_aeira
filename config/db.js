const mongoose = require('mongoose');


const uri = process.env.MONGODB_URI || 'mongodb+srv://matvic_db_user:IE51a9a7BDPmSJTz@aeira.bjrkifr.mongodb.net/?appName=Aeira';

mongoose.connect(uri)
  .then(() => console.log('MongoDB Atlas conectado'))
  .catch(err => console.error(err));

module.exports = mongoose;
