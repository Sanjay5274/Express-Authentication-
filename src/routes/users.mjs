import express from "express";
import { Router } from "express";
import {users} from '../util/constent.mjs';
import { getUserIndexByid } from "../util/middleware.mjs";
import { userValidationSchema } from "../util/validationSchemas.mjs";
import { validationResult, matchedData,checkSchema} from "express-validator";
import {User} from "../mongoose/schema/user.mjs"
import { hashPassword } from "../util/helper.mjs";
 
const router =Router();

router.get('/api/users',(req,res)=>{
//    console.log(req.cookies);
    if(req.signedCookies.user && req.signedCookies.user ==='Admin'){
        const {query:{filter,value}}=req;
    if(filter && value){
        return res.send(
            users.filter(
                (user)=>user[filter].toLowerCase().includes(value)));
    }
    return res.send(users);

    }else{
        return res.status(400).send({msg:"ur not having cookie"});
    }
    
})

router.get('/api/users/:id',(req,res)=>{
    const id =parseInt(req.params.id);
    if(isNaN(id)){
       return res.status(400).send({msg:"Bad Request , Invalid id"});
    }
    // console.log(id);
    const user =users.find((user)=>user.id === id);
    if(user){
        return res.send(user);
        console.log(user);
    }
   return res.status(404).send({msg:"User not found!"});
})
router.use(express.json());
router.post('/api/users',
    checkSchema(userValidationSchema),
    async (req,res)=>{
    const result = validationResult(req);
    if(!result.isEmpty()){
        return res.status(400).send({error:result.array()});
    }
    const body=matchedData(req);
    body.password = hashPassword(body.password);
    if(!body.user_name){
        return res.status(400).send({msg:"Bad request"});
    }
    const newUser= new User(body);
    try{
        const savedUser = await newUser.save();
        return res.status(201).send(savedUser);
    }
    catch(err){
        console.log(err);
        return res.status(400).send({msg: "User not Saved"});
    }
    users.push(newUser);
    return res.status(201).send(newUser);
})

router.put('/api/users/:id',getUserIndexByid,(req,res)=>{
    const userIndex=req.userIndex;
    const {body}=req;
    const updatedUser={
        id:id,
        ...body
    }
    users[userIndex]=updatedUser;
    return res.status(200).send({msg:"Updated!"});

})


router.patch('/api/users/:id',getUserIndexByid,(req,res)=>{
    const userIndex=req.userIndex;
    const {body}=req;
    users[userIndex]={...users[userIndex], ...body};
    return res.status(200).send({msg:"Updated!"});
})

router.delete("/api/users/:id",getUserIndexByid,(req,res)=>{
    const userIndex=req.userIndex;
    users.splice(userIndex,1);
    res.sendStatus(200);
})

export default router;