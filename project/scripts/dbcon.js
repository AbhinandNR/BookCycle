const mongoose = require('mongoose');


const MONGODB_URI ='mongodb+srv://abhinand:123@cluster0.chiuzxb.mongodb.net/bookcycle?retryWrites=true&w=majority&appName=Cluster0';


async function connectDB() {

    try{

        await mongoose.connect(MONGODB_URI,{
            useNewUrlParser : true,
            useUnifiedTopology : true
        });
        console.log("Connected");

    }
    catch(error)
    {
        console.error("Connection error")
    }

    
}

const userSchema = new mongoose.Schema(
    {
        name : String,
        email : String,
        password : String,
    }
);

const User = mongoose.model("User",userSchema);

module.exports = {
    connectDB,
    User
};