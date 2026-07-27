import express from "express";
import UserRoute from './routes/users.mjs';
import  products  from "./routes/product.mjs";
import cookieParser, { signedCookie } from "cookie-parser";
import session from "express-session";
import { Strategy as localStrategy } from "passport-local";
import passport from "passport";
import users from "../src/util/constent.mjs";
import mongoose from 'mongoose';
import {User} from "./mongoose/schema/user.mjs"
import { comparePassword } from "./util/helper.mjs";

const app = express();
app.use(cookieParser("codeword"));

mongoose.connect('mongodb://localhost/express')
.then(()=>console.log('DB connected'))
.catch((err)=>console.log('Error:'+err ));

app.use(
    session({
        secret:"Rombha Secret",
        saveUninitialized:false,
        resave:false,
        cookie:{
            maxAge:60*60000
        }
}));
app.use(passport.initialize());
app.use(passport.session());

passport.use(new localStrategy(
    {usernameField:"user_name",passwordField:"password"},
    async (user_name, password, done)=>{
    try{
        const user = await User.findOne({user_name: user_name});
        if(!user){
            return done(null, false, {message: "Invalid username"});
        }
        if(comparePassword(password, user.password)){
            return done(null, false, {message: "Incorrect Password"});
        }
        return done(null, user);
    }catch(err){
        console.log(err);
        return done(err, false);
    }
}));


passport.serializeUser((user,done)=>{
    done(null,user.id);
});
passport.deserializeUser(async(id,done)=>{
    try{
        const user = await User.findById(id);
        done(null, user);
    }
    catch(err){
        console.log(err);
        done(err, false);
    }
})

app.use(UserRoute);
app.use(products);

app.post('/login',(req,res,next)=>{
    passport.authenticate("local",(err,user,info)=>{
        if(err) return next(err);
        if(!user){
            return res.status(401).json({message:info?.message || "Login Failed"});
        }
        req.logIn(user,(err)=>{
            if(err) return next(err);
            return res.json({message:"Login successfull",user});
        });
    })(req,res,next);
});

app.get('/',(req,res)=>{
    // res.cookie("user","Admin",{maxAge:60000*60,signed:true});
    // console.log(req.session);
    console.log(req.session.id);
    req.sessionStore.get(req.session.id,(err,sessionData)=>{
        if(err){
            console.log(err);
        }
        else{
            console.log(sessionData);
        }
    });
    res.send({mgs:"Heyyy buddy"});
    
    
});

const PORT = 3000;
app.listen(PORT,()=>{
    console.log('App is running on localhost '+PORT);
});
